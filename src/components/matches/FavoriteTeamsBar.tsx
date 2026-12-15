'use client';

import Link from 'next/link';
import { Star, Radio, Calendar } from 'lucide-react';
import { useFavoriteTeams } from '@/lib/hooks/useFavoriteTeams';
import { MatchRecord } from '@/types/database';
import { TeamLogo } from '@/components/ui/TeamLogo';

interface FavoriteTeamsBarProps {
  matches: MatchRecord[];
}

export function FavoriteTeamsBar({ matches }: FavoriteTeamsBarProps) {
  const { favorites, isLoaded } = useFavoriteTeams();

  if (!isLoaded || favorites.length === 0) {
    return null;
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <section
      aria-label="?????? ???????"
      className="rounded-2xl bg-[#18181b] border border-amber-500/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400 shrink-0">
        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
        <span>???? ???????:</span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 flex-1">
        {favorites.map((fav) => {
          const lowerName = fav.name.toLowerCase();
          const teamMatches = matches.filter(
            (m) =>
              (m.team1_name || '').toLowerCase() === lowerName ||
              (m.team2_name || '').toLowerCase() === lowerName
          );

          const isLive = teamMatches.some((m) => m.status === 'running');
          const playsToday =
            !isLive &&
            teamMatches.some(
              (m) =>
                m.status === 'not_started' &&
                m.scheduled_at &&
                m.scheduled_at.slice(0, 10) === todayStr
            );

          return (
            <Link
              key={fav.slug || fav.name}
              href={`/team/${fav.slug}`}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 ${
                isLive
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                  : playsToday
                  ? 'bg-amber-500/10 border-amber-500/40 text-zinc-100'
                  : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-300'
              }`}
            >
              <TeamLogo src={fav.logo || null} alt={fav.name} size={18} />
              <span>{fav.name}</span>

              {isLive && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-400 text-[10px] font-black uppercase">
                  <Radio className="w-2.5 h-2.5 animate-pulse" />
                  LIVE
                </span>
              )}

              {playsToday && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                  <Calendar className="w-2.5 h-2.5" />
                  ????????
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
