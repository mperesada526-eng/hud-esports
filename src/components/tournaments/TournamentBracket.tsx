import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { formatKyivDateTime } from '@/lib/utils/date';

export interface BracketMatch {
  id: string; slug: string; status: string; scheduled_at: string; tournament_name?: string | null;
  team1_name: string; team1_logo: string | null; team1_score: number;
  team2_name: string; team2_logo: string | null; team2_score: number;
}

function classifyStage(match: BracketMatch): 'qf' | 'sf' | 'gf' | 'other' {
  const t = (match.tournament_name || '').toLowerCase();
  if (/grand\s*final|final|фінал/i.test(t) && !/semi|quarter|півфінал|чверть/i.test(t)) return 'gf';
  if (/semi|півфінал/i.test(t)) return 'sf';
  if (/quarter|чверть/i.test(t)) return 'qf';
  return 'other';
}

function BracketCard({ match }: { match: BracketMatch }) {
  const isLive = match.status === 'running';
  const isFinished = match.status === 'finished';
  const t1Won = isFinished && match.team1_score > match.team2_score;
  const t2Won = isFinished && match.team2_score > match.team1_score;

  return (
    <Link href={`/match/${match.slug}`} className={`block rounded-xl bg-zinc-950 border transition-all p-2.5 space-y-1.5 ${isLive ? 'border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'border-zinc-800/90 hover:border-emerald-500/40'}`}>
      <div className="flex items-center justify-between text-[10px] text-zinc-500 px-1">
        <span className={isLive ? 'text-emerald-400 font-extrabold animate-pulse' : ''}>{isLive ? 'LIVE' : formatKyivDateTime(match.scheduled_at)}</span>
        {match.tournament_name && <span className="truncate max-w-[110px]">{match.tournament_name}</span>}
      </div>
      <div className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg ${t1Won ? 'bg-emerald-500/10 text-white' : 'bg-zinc-900/70 text-zinc-300'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <TeamLogo src={match.team1_logo} alt={match.team1_name} size={18} />
          <span className={`text-xs truncate ${t1Won ? 'font-extrabold' : 'font-semibold'}`}>{match.team1_name}</span>
        </div>
        <span className={`text-xs font-black px-1.5 py-0.5 rounded ${t1Won ? 'text-emerald-400' : 'text-zinc-400'}`}>{match.status === 'not_started' ? '-' : match.team1_score}</span>
      </div>
      <div className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg ${t2Won ? 'bg-emerald-500/10 text-white' : 'bg-zinc-900/70 text-zinc-300'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <TeamLogo src={match.team2_logo} alt={match.team2_name} size={18} />
          <span className={`text-xs truncate ${t2Won ? 'font-extrabold' : 'font-semibold'}`}>{match.team2_name}</span>
        </div>
        <span className={`text-xs font-black px-1.5 py-0.5 rounded ${t2Won ? 'text-emerald-400' : 'text-zinc-400'}`}>{match.status === 'not_started' ? '-' : match.team2_score}</span>
      </div>
    </Link>
  );
}

export function TournamentBracket({ matches, videogame }: { matches: BracketMatch[]; videogame: string }) {
  if (videogame === 'fortnite' || matches.length < 2) return null;
  const sorted = [...matches].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  let qf = sorted.filter((m) => classifyStage(m) === 'qf').slice(0, 4);
  let sf = sorted.filter((m) => classifyStage(m) === 'sf').slice(0, 2);
  let gf = sorted.filter((m) => classifyStage(m) === 'gf').slice(0, 1);

  if (qf.length === 0 && sf.length === 0 && gf.length === 0) {
    const tail = sorted.slice(-7);
    if (tail.length >= 7) { qf = tail.slice(0, 4); sf = tail.slice(4, 6); gf = tail.slice(6, 7); }
    else if (tail.length >= 3) { sf = tail.slice(0, 2); gf = tail.slice(2, 3); }
    else { sf = tail.slice(0, 1); gf = tail.slice(1, 2); }
  }

  const columns: Array<{ title: string; items: BracketMatch[]; isFinal?: boolean }> = [];
  if (qf.length > 0) columns.push({ title: 'Чвертьфінали (QF)', items: qf });
  if (sf.length > 0) columns.push({ title: 'Півфінали (SF)', items: sf });
  if (gf.length > 0) columns.push({ title: 'Гранд-фінал', items: gf, isFinal: true });
  if (columns.length === 0) return null;

  return (
    <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2>Турнірна сітка (Playoff Bracket)</h2>
        </div>
        <span className="text-xs text-zinc-400">Натисніть на матч для деталей</span>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="grid gap-6 min-w-[680px]" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(220px, 1fr))` }}>
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col justify-between space-y-3">
              <div className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-lg border text-center ${col.isFinal ? 'bg-amber-500/15 border-amber-500/30 text-amber-300' : 'bg-zinc-950 border-zinc-800 text-zinc-400'}`}>{col.title}</div>
              <div className="flex-1 flex flex-col justify-around gap-3">{col.items.map((m) => <BracketCard key={m.id} match={m} />)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
