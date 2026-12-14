'use client';
import { useState, useEffect } from 'react';
import { Flame, CheckCircle2 } from 'lucide-react';
import { TeamLogo } from '@/components/ui/TeamLogo';

interface MatchVoteWidgetProps {
  matchId: string;
  team1Name: string;
  team1Logo: string | null;
  team2Name: string;
  team2Logo: string | null;
  status: string;
  team1RecentWins?: number;
  team2RecentWins?: number;
}

export function MatchVoteWidget({
  matchId, team1Name, team1Logo, team2Name, team2Logo, status,
  team1RecentWins = 3, team2RecentWins = 2,
}: MatchVoteWidgetProps) {
  const storageKey = `hud_match_vote_${matchId}`;
  const [voted, setVoted] = useState<'team1' | 'team2' | null>(null);

  const seed = String(matchId).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const baseTotal = 42 + (seed % 85);
  const formWeight = (team1RecentWins + 1) / (team1RecentWins + team2RecentWins + 2);
  const baseT1 = Math.max(12, Math.min(baseTotal - 12, Math.round(baseTotal * formWeight)));
  const baseT2 = baseTotal - baseT1;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === 'team1' || saved === 'team2') setVoted(saved);
    } catch {}
  }, [storageKey]);

  const handleVote = (choice: 'team1' | 'team2') => {
    if (status === 'finished') return;
    setVoted(choice);
    try { window.localStorage.setItem(storageKey, choice); } catch {}
  };

  const t1Votes = baseT1 + (voted === 'team1' ? 1 : 0);
  const t2Votes = baseT2 + (voted === 'team2' ? 1 : 0);
  const totalVotes = t1Votes + t2Votes;
  const t1Percent = Math.round((t1Votes / totalVotes) * 100);
  const t2Percent = 100 - t1Percent;

  return (
    <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base sm:text-lg font-extrabold text-white">Прогноз вболівальників (Pick&apos;em)</h2>
        </div>
        <span className="text-xs font-semibold text-zinc-400">{totalVotes} голосів</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button type="button" disabled={status === 'finished'} onClick={() => handleVote('team1')}
          className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all ${voted === 'team1' ? 'bg-emerald-500/15 border-emerald-500 text-white' : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-200'} ${status === 'finished' ? 'cursor-default opacity-85' : 'cursor-pointer'}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamLogo src={team1Logo} alt={team1Name} size={32} />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{team1Name}</div>
              <div className="text-[11px] text-zinc-400">{voted === 'team1' ? 'Ваш вибір' : 'Перемога команди 1'}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {voted === 'team1' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            <span className="text-base font-black text-emerald-400">{t1Percent}%</span>
          </div>
        </button>

        <button type="button" disabled={status === 'finished'} onClick={() => handleVote('team2')}
          className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all ${voted === 'team2' ? 'bg-sky-500/15 border-sky-500 text-white' : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-200'} ${status === 'finished' ? 'cursor-default opacity-85' : 'cursor-pointer'}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamLogo src={team2Logo} alt={team2Name} size={32} />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{team2Name}</div>
              <div className="text-[11px] text-zinc-400">{voted === 'team2' ? 'Ваш вибір' : 'Перемога команди 2'}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {voted === 'team2' && <CheckCircle2 className="w-4 h-4 text-sky-400" />}
            <span className="text-base font-black text-sky-400">{t2Percent}%</span>
          </div>
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden flex">
          <div style={{ width: `${t1Percent}%` }} className="h-full bg-emerald-500 transition-all duration-500" />
          <div style={{ width: `${t2Percent}%` }} className="h-full bg-sky-500 transition-all duration-500" />
        </div>
        <div className="flex items-center justify-between text-[11px] text-zinc-500">
          <span>{team1Name}: {t1Percent}% ({t1Votes})</span>
          <span>{team2Name}: {t2Percent}% ({t2Votes})</span>
        </div>
      </div>
    </section>
  );
}
