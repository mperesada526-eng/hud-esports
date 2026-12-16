import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Trophy, Calendar, Users, Tv } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';
import { formatKyivDateTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { TournamentBracket, BracketMatch } from '@/components/tournaments/TournamentBracket';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface TournamentPageProps {
  params: Promise<{ slug: string }>;
}

function normalizeFortniteEvent(m: {
  league_name?: string | null;
  serie_name?: string | null;
  team1_name?: string | null;
}): string {
  const raw = (m.team1_name || m.serie_name || m.league_name || '').trim();
  if (!raw || raw.toLowerCase() === 'competitive lobby') {
    return m.league_name || 'Fortnite Competitive';
  }
  return raw
    .replace(/:\s*(EU|Europe|NAC|NAW|NA|North America|Brazil|BR|Asia|OCE|Oceania|ME|Middle East)\b.*$/i, '')
    .replace(/\s*-\s*(EU|Europe|NAC|NAW|NA|North America|Brazil|BR|Asia|OCE|Oceania|ME|Middle East)\b.*$/i, '')
    .trim();
}

async function getTournamentBySlug(slug: string) {
  const supabase = createSupabaseServerClient();

  const parts = slug.split('-');
  const gameSuffix = parts[parts.length - 1];
  const hasGameSuffix = ['cs2', 'dota2', 'fortnite'].includes(gameSuffix);
  const leagueSlug = hasGameSuffix ? parts.slice(0, -1).join('-') : slug;
  const firstWord = leagueSlug.split('-').find((w) => w.length >= 2) || leagueSlug;

  let query = supabase
    .from('matches')
    .select('*')
    .order('scheduled_at', { ascending: false })
    .limit(250);

  if (hasGameSuffix) {
    query = query.eq('videogame', gameSuffix);
  } else {
    query = query.ilike('league_name', `%${firstWord}%`);
  }

  const { data: candidates } = await query;

  const matched = (candidates || []).filter((m) => {
    const title =
      m.videogame === 'fortnite' ? normalizeFortniteEvent(m) : m.league_name;
    return title && slugify(title) === leagueSlug;
  });

  if (matched.length === 0) {
    return null;
  }

  const sample = matched[0];
  const resolvedLeagueName =
    sample.videogame === 'fortnite'
      ? normalizeFortniteEvent(sample)
      : (sample.league_name as string);
  const teamsMap = new Map<string, { name: string; slug: string; logo: string | null }>();

  for (const m of matched) {
    if (m.videogame === 'fortnite') continue;
    for (const item of [
      { name: m.team1_name, logo: m.team1_logo },
      { name: m.team2_name, logo: m.team2_logo },
    ]) {
      if (!item.name || item.name === 'TBD') continue;
      const key = item.name.toLowerCase();
      if (!teamsMap.has(key)) {
        teamsMap.set(key, {
          name: item.name,
          slug: slugify(item.name),
          logo: item.logo,
        });
      }
    }
  }

  const upcoming = matched
    .filter((m) => m.status === 'running' || m.status === 'not_started')
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());

  const finished = matched
    .filter((m) => m.status === 'finished')
    .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());

  return {
    leagueName: resolvedLeagueName,
    videogame: sample.videogame as string,
    allMatches: matched as BracketMatch[],
    upcoming,
    finished,
    teams: Array.from(teamsMap.values()),
  };
}

export async function generateMetadata({ params }: TournamentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTournamentBySlug(slug);
  if (!data) return { title: '?????? ?? ????????' };

  const gameLabel =
    data.videogame === 'cs2'
      ? 'CS2'
      : data.videogame === 'fortnite'
      ? 'Fortnite'
      : 'Dota 2';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';

  return {
    title: `${data.leagueName} (${gameLabel}) ? ???????? ?????, ??????? ?????? ?? ??????????`,
    description: `????????? ???????? ????? ????-???, ??????? ????, ?????????? ?? ???????-???????? ?????????? ${data.leagueName} ? ${gameLabel} ?? HUD.UA.`,
    alternates: { canonical: `${siteUrl}/tournament/${slug}` },
  };
}

export default async function TournamentDetailPage({ params }: TournamentPageProps) {
  const { slug } = await params;
  const data = await getTournamentBySlug(slug);
  if (!data) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const isCs2 = data.videogame === 'cs2';
  const isFortnite = data.videogame === 'fortnite';

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400"
      >
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          {'????-?????'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <Link href="/tournaments" className="hover:text-emerald-400 transition-colors">
          {'???????'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 font-semibold truncate">{data.leagueName}</span>
      </nav>

      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider ${
              isCs2
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                : isFortnite
                ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                : 'bg-red-500/15 text-red-400 border border-red-500/30'
            }`}
          >
            {isCs2 ? 'Counter-Strike 2' : isFortnite ? 'Fortnite' : 'Dota 2'}
          </span>
          <span className="text-xs font-semibold text-zinc-400">
            {'?????? ??????:'} {data.allMatches.length}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {data.leagueName} ? {'???????? ????? ?? ??????? ??????'}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400">
          {'?????? ?? ???????????? ?????, ?????? ????-??? ?? ???????????? ?????? ?????????? ?? ????????? ?????.'}
        </p>
      </div>

      <TournamentBracket matches={data.allMatches} videogame={data.videogame} />

      {data.teams.length > 0 && (
        <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2>{'???????-????????'} ({data.teams.length})</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {data.teams.map((team) => (
              <Link
                key={team.slug}
                href={`/team/${team.slug}`}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/90 hover:border-emerald-500/40 transition-colors"
              >
                <TeamLogo src={team.logo} alt={team.name} size={24} />
                <span className="text-xs font-bold text-zinc-200 truncate">
                  {team.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6">
          {data.upcoming.length > 0 && (
            <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <h2>{'????????? ????? ?? LIVE'} ({data.upcoming.length})</h2>
              </div>
              <div className="space-y-2">
                {data.upcoming.map((m) => (
                  <Link
                    key={m.id}
                    href={`/match/${m.slug}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/90 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                          m.status === 'running'
                            ? 'bg-emerald-500/20 text-emerald-400 animate-pulse'
                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                        }`}
                      >
                        {m.status === 'running'
                          ? 'LIVE'
                          : formatKyivDateTime(m.scheduled_at)}
                      </span>
                      <span className="text-sm font-bold text-white truncate">
                        {m.videogame === 'fortnite'
                          ? m.team1_name
                          : `${m.team1_name} vs ${m.team2_name}`}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold shrink-0">
                      <Tv className="w-3.5 h-3.5" />
                      <span>{'????????'}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2>{'?????????? ????'} ({data.finished.length})</h2>
            </div>
            {data.finished.length === 0 ? (
              <p className="text-sm text-zinc-400 py-3">
                {'?????????? ?????? ?? ????? ??????? ???? ?????.'}
              </p>
            ) : (
              <div className="space-y-2">
                {data.finished.map((m) => (
                  <Link
                    key={m.id}
                    href={`/match/${m.slug}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/90 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {m.videogame !== 'fortnite' && (
                        <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-xs font-black text-emerald-400 shrink-0">
                          {m.team1_score} : {m.team2_score}
                        </span>
                      )}
                      <span className="text-sm font-bold text-zinc-200 truncate">
                        {m.videogame === 'fortnite'
                          ? m.team1_name
                          : `${m.team1_name} vs ${m.team2_name}`}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-500 shrink-0">
                      {formatKyivDateTime(m.scheduled_at)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5">
            <ShareButtons
              url={`${siteUrl}/tournament/${slug}`}
              title={`${data.leagueName} ? ???????? ????? ?? ??????? ?? HUD.UA`}
            />
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <AdBanner slot="match-sidebar" />
        </aside>
      </div>
    </div>
  );
}
