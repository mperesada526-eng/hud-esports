import Link from 'next/link';
import { History, TrendingUp } from 'lucide-react';
import { formatKyivDateTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';

export interface H2HMatchItem {
  id: string;
  slug: string;
  scheduled_at: string;
  league_name: string;
  team1_name: string;
  team1_score: number;
  team2_name: string;
  team2_score: number;
}

interface MatchH2HBlockProps {
  team1Name: string;
  team1Logo: string | null;
  team2Name: string;
  team2Logo: string | null;
  h2hMatches: H2HMatchItem[];
  team1Form: H2HMatchItem[];
  team2Form: H2HMatchItem[];
  team1Winrate?: number;
  team2Winrate?: number;
  team1SampleSize?: number;
  team2SampleSize?: number;
}

function getBadge(match: H2HMatchItem, targetTeam: string): 'W' | 'L' {
  const isT1 = match.team1_name.toLowerCase() === targetTeam.toLowerCase();
  const myScore = isT1 ? match.team1_score : match.team2_score;
  const oppScore = isT1 ? match.team2_score : match.team1_score;
  return myScore > oppScore ? 'W' : 'L';
}

export function MatchH2HBlock({
  team1Name, team1Logo, team2Name, team2Logo, h2hMatches, team1Form, team2Form,
  team1Winrate,
  team2Winrate,
  team1SampleSize = 0,
  team2SampleSize = 0,
}: MatchH2HBlockProps) {
  let t1Wins = 0;
  let t2Wins = 0;
  for (const m of h2hMatches) {
    if (getBadge(m, team1Name) === 'W') t1Wins++;
    else t2Wins++;
  }

  return (
    <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-6">
      {(team1SampleSize > 0 || team2SampleSize > 0) && (
        <div className="space-y-3 pb-4 border-b border-zinc-800/80">
          <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
            {'\u0412\u0456\u0434\u0441\u043e\u0442\u043e\u043a \u043f\u0435\u0440\u0435\u043c\u043e\u0433 (\u043e\u0441\u0442\u0430\u043d\u043d\u0456 ' + Math.max(team1SampleSize, team2SampleSize) + ' \u0456\u0433\u043e\u0440)'}
          </span>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-200 truncate">{team1Name}</span>
                <span className="font-black text-emerald-400">{team1Winrate ?? 50}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                <div style={{ width: `${team1Winrate ?? 50}%` }} className="h-full bg-emerald-500 rounded-full" />
              </div>
            </div>
            <div className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-200 truncate">{team2Name}</span>
                <span className="font-black text-sky-400">{team2Winrate ?? 50}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                <div style={{ width: `${team2Winrate ?? 50}%` }} className="h-full bg-sky-500 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <h2>Поточна форма команд (останні 5 ігор)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[{ name: team1Name, logo: team1Logo, form: team1Form }, { name: team2Name, logo: team2Logo, form: team2Form }].map((item) => (
            <div key={item.name} className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <TeamLogo src={item.logo} alt={item.name} size={28} />
                <span className="text-sm font-bold text-white truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {item.form.length === 0 ? (
                  <span className="text-xs text-zinc-500">Немає даних</span>
                ) : (
                  item.form.map((m) => {
                    const b = getBadge(m, item.name);
                    return (
                      <Link key={m.id} href={`/match/${m.slug}`} title={`${m.team1_name} ${m.team1_score}:${m.team2_score} ${m.team2_name}`}
                        className={`w-6 h-6 rounded flex items-center justify-center text-[11px] font-black transition-transform hover:scale-110 ${b === 'W' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'}`}>
                        {b}
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-zinc-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
            <History className="w-5 h-5 text-amber-400" />
            <h2>Історія особистих зустрічей (H2H)</h2>
          </div>
          {h2hMatches.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-extrabold px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800">
              <span className="text-emerald-400">{team1Name}: {t1Wins}</span>
              <span className="text-zinc-600">|</span>
              <span className="text-sky-400">{team2Name}: {t2Wins}</span>
            </div>
          )}
        </div>

        {h2hMatches.length === 0 ? (
          <p className="text-xs sm:text-sm text-zinc-400 bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-4">
            Команди {team1Name} та {team2Name} раніше не зустрічалися в офіційних матчах нашої бази.
          </p>
        ) : (
          <div className="space-y-2">
            {h2hMatches.map((m) => (
              <Link key={m.id} href={`/match/${m.slug}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/90 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-xs font-black text-emerald-400 shrink-0">{m.team1_score} : {m.team2_score}</span>
                  <span className="text-xs sm:text-sm font-bold text-zinc-200 truncate">{m.team1_name} vs {m.team2_name}</span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 text-[11px] text-zinc-500">
                  <span className="truncate">{m.league_name}</span>
                  <span className="shrink-0">{formatKyivDateTime(m.scheduled_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
