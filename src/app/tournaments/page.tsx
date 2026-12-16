import type { Metadata } from 'next';
import Link from 'next/link';
import { Trophy, Calendar, Radio, ArrowRight, Users } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

export const metadata: Metadata = {
  title: '??????? ? CS2, Dota 2 ?? Fortnite ? ???????, ????? ?? ??????????',
  description:
    '??? ????????? ?????????????? ??????? ? Counter-Strike 2, Dota 2 ?? Fortnite. ???????? ????? ????-???, ??????? ?????? ?? ?????? ??????????? ?????? ?? HUD.UA.',
};

interface TournamentsPageProps {
  searchParams: Promise<{ game?: string }>;
}

interface TournamentSummary {
  slug: string;
  name: string;
  videogame: string;
  status: 'live' | 'upcoming' | 'finished';
  matchesCount: number;
  hasUkrainian: boolean;
  nextMatchAt: string;
  teams: string[];
}

function getFortniteEventTitle(r: {
  league_name?: string | null;
  serie_name?: string | null;
  team1_name?: string | null;
}): string {
  const raw = (r.team1_name || r.serie_name || r.league_name || '').trim();
  if (!raw || raw.toLowerCase() === 'competitive lobby') {
    return r.league_name || 'Fortnite Competitive';
  }
  return raw
    .replace(/:\s*(EU|Europe|NAC|NAW|NA|North America|Brazil|BR|Asia|OCE|Oceania|ME|Middle East)\b.*$/i, '')
    .replace(/\s*-\s*(EU|Europe|NAC|NAW|NA|North America|Brazil|BR|Asia|OCE|Oceania|ME|Middle East)\b.*$/i, '')
    .trim();
}

export default async function TournamentsPage({ searchParams }: TournamentsPageProps) {
  const { game } = await searchParams;
  const activeGame = game && ['cs2', 'dota2', 'fortnite'].includes(game) ? game : 'all';

  const supabase = createSupabaseServerClient();
  let query = supabase
    .from('matches')
    .select(
      'league_name, serie_name, videogame, status, scheduled_at, team1_name, team2_name, has_ukrainian_team'
    )
    .order('scheduled_at', { ascending: false })
    .limit(400);

  if (activeGame !== 'all') {
    query = query.eq('videogame', activeGame);
  }

  const { data: rows } = await query;
  const map = new Map<string, TournamentSummary>();

  for (const r of rows || []) {
    const displayLeagueName =
      r.videogame === 'fortnite' ? getFortniteEventTitle(r) : r.league_name;
    if (!displayLeagueName) continue;
    const key = `${displayLeagueName.toLowerCase()}__${r.videogame}`;
    const existing = map.get(key);

    const rowStatus: 'live' | 'upcoming' | 'finished' =
      r.status === 'running'
        ? 'live'
        : r.status === 'not_started'
        ? 'upcoming'
        : 'finished';

    if (!existing) {
      const initialTeams = new Set<string>();
      if (r.team1_name && r.team1_name !== 'TBD') initialTeams.add(r.team1_name);
      if (r.team2_name && r.team2_name !== 'TBD' && r.videogame !== 'fortnite') {
        initialTeams.add(r.team2_name);
      }

      map.set(key, {
        slug: `${slugify(displayLeagueName)}-${r.videogame}`,
        name: displayLeagueName,
        videogame: r.videogame,
        status: rowStatus,
        matchesCount: 1,
        hasUkrainian: Boolean(r.has_ukrainian_team),
        nextMatchAt: r.scheduled_at,
        teams: Array.from(initialTeams),
      });
    } else {
      existing.matchesCount += 1;
      if (r.has_ukrainian_team) existing.hasUkrainian = true;
      if (rowStatus === 'live') existing.status = 'live';
      else if (rowStatus === 'upcoming' && existing.status === 'finished') {
        existing.status = 'upcoming';
      }
      if (
        r.team1_name &&
        r.team1_name !== 'TBD' &&
        !existing.teams.includes(r.team1_name) &&
        existing.teams.length < 8
      ) {
        existing.teams.push(r.team1_name);
      }
      if (
        r.videogame !== 'fortnite' &&
        r.team2_name &&
        r.team2_name !== 'TBD' &&
        !existing.teams.includes(r.team2_name) &&
        existing.teams.length < 8
      ) {
        existing.teams.push(r.team2_name);
      }
    }
  }

  const statusWeight = { live: 0, upcoming: 1, finished: 2 };
  const tournaments = Array.from(map.values()).sort(
    (a, b) =>
      statusWeight[a.status] - statusWeight[b.status] ||
      b.matchesCount - a.matchesCount
  );

  const tabs = [
    { id: 'all', label: '??? ???????' },
    { id: 'cs2', label: 'CS2' },
    { id: 'dota2', label: 'Dota 2' },
    { id: 'fortnite', label: 'Fortnite' },
  ];

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />

      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
            <Trophy className="w-4 h-4" />
            <span>{'????????? ????? HUD.UA'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {'?????????????? ??????? ?? ????? ????-???'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            {'??????? ?????????, ??? ??????????? ???????? ?????, ???????-???????? ?? ??????? ????'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.id === 'all' ? '/tournaments' : `/tournaments?game=${tab.id}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeGame === tab.id
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {tournaments.length === 0 ? (
        <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-10 text-center text-sm text-zinc-400">
          {'?????? ????? ???????? ???????? ? ???????? ?????????.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournaments.map((t) => {
            const isCs2 = t.videogame === 'cs2';
            const isFortnite = t.videogame === 'fortnite';

            return (
              <Link
                key={t.slug}
                href={`/tournament/${t.slug}`}
                className="group rounded-2xl bg-[#18181b] border border-zinc-800/90 hover:border-emerald-500/50 p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider ${
                        isCs2
                          ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                          : isFortnite
                          ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                          : 'bg-red-500/15 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {isCs2 ? 'CS2' : isFortnite ? 'Fortnite' : 'Dota 2'}
                    </span>

                    {t.status === 'live' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-extrabold">
                        <Radio className="w-3 h-3 animate-pulse" />
                        {'LIVE ?????'}
                      </span>
                    ) : t.status === 'upcoming' ? (
                      <span className="text-[11px] font-semibold text-zinc-400">
                        {'?????? / ?????'}
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-zinc-500">
                        {'?????????'}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base sm:text-lg font-extrabold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {t.name}
                  </h2>

                  {t.teams.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Users className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{t.teams.join(', ')}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t.matchesCount} {'??????'}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 text-emerald-400 font-bold group-hover:translate-x-0.5 transition-transform">
                    <span>{'????? ?? ?????'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
