import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ChevronRight,
  Users,
  Calendar,
  Trophy,
  Tv,
  Shield,
} from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatKyivDateTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { FavoriteTeamButton } from '@/components/ui/FavoriteTeamButton';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface TeamPageProps {
  params: Promise<{ slug: string }>;
}

interface RosterPlayer {
  id?: number;
  name: string;
  first_name?: string | null;
  last_name?: string | null;
  image_url?: string | null;
  role?: string | null;
  nationality?: string | null;
}

interface TeamRecord {
  id: string;
  slug: string;
  name: string;
  acronym: string | null;
  logo_url: string | null;
  videogame: string;
  location: string | null;
  is_ukrainian: boolean;
  players?: RosterPlayer[] | null;
}

async function getTeamData(slug: string) {
  const supabase = createSupabaseServerClient();

  const { data: teamData, error } = await supabase
    .from('teams')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !teamData) {
    return { team: null, upcomingMatches: [], recentMatches: [] };
  }

  const team = teamData as TeamRecord;
  const escapedName = team.name.replace(/,/g, '');

  const [upcomingRes, recentRes] = await Promise.all([
    supabase
      .from('matches')
      .select('*')
      .eq('videogame', team.videogame)
      .in('status', ['running', 'not_started'])
      .or(`team1_name.ilike.${escapedName},team2_name.ilike.${escapedName}`)
      .order('scheduled_at', { ascending: true })
      .limit(10),
    supabase
      .from('matches')
      .select('*')
      .eq('videogame', team.videogame)
      .eq('status', 'finished')
      .or(`team1_name.ilike.${escapedName},team2_name.ilike.${escapedName}`)
      .order('scheduled_at', { ascending: false })
      .limit(10),
  ]);

  return {
    team,
    upcomingMatches: upcomingRes.data || [],
    recentMatches: recentRes.data || [],
  };
}

export async function generateMetadata({
  params,
}: TeamPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { team } = await getTeamData(slug);

  if (!team) {
    return { title: '\u041a\u043e\u043c\u0430\u043d\u0434\u0443 \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e' };
  }

  const gameName =
    team.videogame === 'cs2'
      ? 'CS2'
      : team.videogame === 'fortnite'
      ? 'Fortnite'
      : 'Dota 2';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';

  return {
    title: `${team.name} (${gameName}) \u2014 \u0440\u043e\u0437\u043a\u043b\u0430\u0434 \u043c\u0430\u0442\u0447\u0456\u0432, \u0441\u043a\u043b\u0430\u0434 \u0442\u0430 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0438`,
    description: `\u0410\u043a\u0442\u0443\u0430\u043b\u044c\u043d\u0438\u0439 \u0440\u043e\u0437\u043a\u043b\u0430\u0434 \u0456\u0433\u043e\u0440, \u043e\u0441\u0442\u0430\u043d\u043d\u0456 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0438 \u0442\u0430 \u0441\u043a\u043b\u0430\u0434 \u043a\u043e\u043c\u0430\u043d\u0434\u0438 ${team.name} \u0443 ${gameName} \u043d\u0430 \u043f\u043e\u0440\u0442\u0430\u043b\u0456 HUD.UA.`,
    alternates: {
      canonical: `${siteUrl}/team/${slug}`,
    },
  };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { slug } = await params;
  const { team, upcomingMatches, recentMatches } = await getTeamData(slug);

  if (!team) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const isCs2 = team.videogame === 'cs2';
  const isFortnite = team.videogame === 'fortnite';
  const players = Array.isArray(team.players) ? team.players : [];

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400"
      >
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          {'\u041c\u0430\u0442\u0447-\u0446\u0435\u043d\u0442\u0440'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 font-semibold">{team.name}</span>
      </nav>

      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center p-2.5 shrink-0">
            <TeamLogo src={team.logo_url} alt={team.name} size={64} />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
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

              {team.is_ukrainian && (
                <span className="px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-bold">
                  {'\ud83c\uddfa\ud83c\udde6 \u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430 \u043a\u043e\u043c\u0430\u043d\u0434\u0430'}
                </span>
              )}

              {team.acronym && (
                <span className="text-xs font-bold text-zinc-500">
                  [{team.acronym}]
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {team.name}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-400">
              {'\u0420\u043e\u0437\u043a\u043b\u0430\u0434 \u043c\u0430\u0442\u0447\u0456\u0432, \u043b\u0430\u0439\u0432-\u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0438 \u0442\u0430 \u0430\u043a\u0442\u0443\u0430\u043b\u044c\u043d\u0438\u0439 \u0441\u043a\u043b\u0430\u0434'}
            </p>
          </div>
        </div>

        <FavoriteTeamButton
          team={{
            slug: team.slug,
            name: team.name,
            logo: team.logo_url,
            videogame: team.videogame,
          }}
        />
      </div>

      {players.length > 0 && (
        <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2>{'\u0410\u043a\u0442\u0443\u0430\u043b\u044c\u043d\u0438\u0439 \u0441\u043a\u043b\u0430\u0434'} {team.name}</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {players.map((player, idx) => (
              <div
                key={player.id || `${player.name}-${idx}`}
                className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3 flex flex-col items-center text-center gap-2"
              >
                {player.image_url ? (
                  <img
                    src={player.image_url}
                    alt={player.name}
                    className="w-12 h-12 rounded-full object-cover bg-zinc-900 border border-zinc-800"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-zinc-600" />
                  </div>
                )}
                <div className="min-w-0 w-full">
                  <div className="text-sm font-bold text-white truncate">
                    {player.name}
                  </div>
                  {(player.first_name || player.last_name) && (
                    <div className="text-[11px] text-zinc-500 truncate">
                      {[player.first_name, player.last_name]
                        .filter(Boolean)
                        .join(' ')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6">
          <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <h2>{'\u041d\u0430\u0439\u0431\u043b\u0438\u0436\u0447\u0456 \u0456\u0433\u0440\u0438 \u0442\u0430 LIVE'} ({upcomingMatches.length})</h2>
            </div>

            {upcomingMatches.length === 0 ? (
              <p className="text-sm text-zinc-400 py-4">
                {'\u041d\u0430\u0440\u0430\u0437\u0456 \u043d\u0435\u043c\u0430\u0454 \u0437\u0430\u043f\u043b\u0430\u043d\u043e\u0432\u0430\u043d\u0438\u0445 \u043e\u0444\u0456\u0446\u0456\u0439\u043d\u0438\u0445 \u043c\u0430\u0442\u0447\u0456\u0432 \u0434\u043b\u044f'} {team.name}.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upcomingMatches.map((m) => (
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
                        {m.team1_name} vs {m.team2_name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-zinc-400">
                      <span className="truncate">{m.league_name}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold shrink-0">
                        <Tv className="w-3.5 h-3.5" />
                        <span>{'\u041c\u0430\u0442\u0447'}</span>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2>{'\u041e\u0441\u0442\u0430\u043d\u043d\u0456 \u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0438'} ({recentMatches.length})</h2>
            </div>

            {recentMatches.length === 0 ? (
              <p className="text-sm text-zinc-400 py-4">
                {'\u0406\u0441\u0442\u043e\u0440\u0456\u044f \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043d\u0438\u0445 \u0456\u0433\u043e\u0440 \u043f\u043e\u043a\u0438 \u0449\u043e \u043f\u043e\u0440\u043e\u0436\u043d\u044f.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentMatches.map((m) => (
                  <Link
                    key={m.id}
                    href={`/match/${m.slug}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/90 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-xs font-black text-emerald-400 shrink-0">
                        {m.team1_score} : {m.team2_score}
                      </span>
                      <span className="text-sm font-bold text-zinc-200 truncate">
                        {m.team1_name} vs {m.team2_name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-zinc-500">
                      <span className="truncate">{m.league_name}</span>
                      <span className="shrink-0">
                        {formatKyivDateTime(m.scheduled_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5">
            <ShareButtons
              url={`${siteUrl}/team/${slug}`}
              title={`${team.name} \u2014 \u0440\u043e\u0437\u043a\u043b\u0430\u0434 \u043c\u0430\u0442\u0447\u0456\u0432 \u0442\u0430 \u0441\u043a\u043b\u0430\u0434 \u043d\u0430 HUD.UA`}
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