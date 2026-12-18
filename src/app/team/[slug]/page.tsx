import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight, Trophy, Tv, Users, User } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatKyivDateTime } from '@/lib/utils/date';
import { slugify } from '@/lib/utils/slug';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { FavoriteTeamButton } from '@/components/teams/FavoriteTeamButton';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface TeamPageProps {
  params: Promise<{ slug: string }>;
}

async function getTeamData(slug: string) {
  const supabase = createSupabaseServerClient();
  const cleanSearch = slug.replace(/-/g, ' ').trim();

  const { data: teamMatches } = await supabase
    .from('matches')
    .select('*')
    .neq('videogame', 'fortnite')
    .or(`team1_name.ilike.%${cleanSearch}%,team2_name.ilike.%${cleanSearch}%`)
    .order('scheduled_at', { ascending: false })
    .limit(60);

  if (!teamMatches || teamMatches.length === 0) {
    return null;
  }

  const exactMatch = teamMatches.find(
    (m) => slugify(m.team1_name || '') === slug || slugify(m.team2_name || '') === slug
  );
  const sample = exactMatch || teamMatches[0];
  const isT1 = slugify(sample.team1_name || '') === slug;
  const teamName = isT1 ? sample.team1_name : sample.team2_name;
  const teamLogo = isT1 ? sample.team1_logo : sample.team2_logo;

  // Ищем любой матч этой команды, где уже загружен состав
  let players: any[] = [];
  for (const m of teamMatches) {
    const mIsT1 = (m.team1_name || '').toLowerCase() === (teamName || '').toLowerCase();
    const r = (m.rosters || {}) as { team1?: any[]; team2?: any[] };
    const candidate = (mIsT1 ? r.team1 : r.team2) || [];
    if (Array.isArray(candidate) && candidate.length > 0) {
      players = candidate;
      break;
    }
  }

  // Отсекаем зависшие старые матчи (например, 15 грудня), которые остались в статусе not_started
  const oneHourAgoMs = Date.now() - 60 * 60 * 1000;
  const sevenHoursAgoMs = Date.now() - 7 * 60 * 60 * 1000;
  const cleanTeamMatches = teamMatches.filter((m) => {
    if (!m.scheduled_at) return m.status !== 'not_started';
    const startMs = new Date(m.scheduled_at).getTime();
    if (m.status === 'not_started' && startMs < oneHourAgoMs) return false;
    if (m.status === 'running' && startMs < sevenHoursAgoMs) return false;
    return true;
  });

  const uaKeywords = [
    'navi',
    'natus vincere',
    'monte',
    'b8',
    'passion ua',
    'lazer cats',
    'favbet',
    'leo',
    'kono',
    'ikla',
    'tnl',
    'inner circle',
    'ukraine',
  ];
  const lowerSlug = slug.replace(/-/g, ' ').toLowerCase();
  const uaPlayersCount = players.filter(
    (p: any) => typeof p?.nationality === 'string' && p.nationality.toUpperCase() === 'UA'
  ).length;
  const isActuallyUkrainian =
    uaKeywords.some((kw) => lowerSlug === kw || lowerSlug.includes(kw)) || uaPlayersCount >= 2;

  const upcoming = cleanTeamMatches
    .filter((m) => m.status === 'running' || m.status === 'not_started')
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());

  const finished = cleanTeamMatches
    .filter((m) => m.status === 'finished')
    .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());

  return {
    team: {
      id: slug,
      slug,
      name: teamName,
      acronym: null,
      logo_url: teamLogo,
      videogame: sample.videogame as string,
      is_ukrainian: isActuallyUkrainian,
      players,
    },
    upcoming,
    finished,
  };
}

export async function generateMetadata({ params }: TeamPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getTeamData(slug);
  if (!data) return { title: 'Команду не знайдено' };

  const gameLabel = data.team.videogame === 'cs2' ? 'CS2' : 'Dota 2';
  return {
    title: `${data.team.name} (${gameLabel}) — розклад матчів, результати та актуальний склад`,
    description: `Усі матчі, результати, розклад та актуальний склад команди ${data.team.name} з ${gameLabel} на порталі HUD.UA.`,
  };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { slug } = await params;
  const data = await getTeamData(slug);
  if (!data) notFound();

  const { team, upcoming, finished } = data;
  const isCs2 = team.videogame === 'cs2';

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />

      <nav className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          Матч-центр
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 font-semibold truncate">{team.name}</span>
      </nav>

      {/* Шапка команды */}
      <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 shrink-0">
            <TeamLogo src={team.logo_url} alt={team.name} size={56} />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider ${
                  isCs2
                    ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                    : 'bg-red-500/15 text-red-400 border border-red-500/30'
                }`}
              >
                {isCs2 ? 'CS2' : 'Dota 2'}
              </span>
              {team.is_ukrainian && (
                <span className="px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-bold">
                  Українська команда
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {team.name}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              Розклад матчів, лайв-результати та актуальний склад
            </p>
          </div>
        </div>

        <FavoriteTeamButton teamName={team.name} />
      </section>

      {/* Актуальный склад команды */}
      {team.players.length > 0 && (
        <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2>Актуальний склад {team.name}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {team.players.map((player: any) => {
              const isUa = player.nationality?.toUpperCase() === 'UA';
              const fullName = [player.first_name, player.last_name]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={player.id || player.name}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    isUa
                      ? 'bg-blue-500/10 border-yellow-400/30'
                      : 'bg-zinc-950 border-zinc-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-zinc-100 truncate">
                          {player.name}
                        </span>
                        {isUa && (
                          <span title="Гравець з України" className="text-xs leading-none">
                            🇺🇦
                          </span>
                        )}
                      </div>
                      {fullName && (
                        <p className="text-xs text-zinc-500 truncate">{fullName}</p>
                      )}
                    </div>
                  </div>
                  {player.nationality && (
                    <span className="text-xs font-mono uppercase text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 shrink-0">
                      {player.nationality}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ближайшие игры */}
      <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
          <Calendar className="w-5 h-5 text-emerald-400" />
          <h2>Найближчі ігри та LIVE ({upcoming.length})</h2>
        </div>

        {upcoming.length === 0 ? (
          <p className="text-sm text-zinc-400 py-2">
            Запланованих матчів найближчим часом немає.
          </p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((m) => (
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
                    {m.status === 'running' ? 'LIVE' : formatKyivDateTime(m.scheduled_at)}
                  </span>
                  <span className="text-sm font-bold text-white truncate">
                    {m.team1_name} vs {m.team2_name}
                  </span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                  <span className="text-zinc-500 truncate">{m.league_name}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold shrink-0">
                    <Tv className="w-3.5 h-3.5" />
                    <span>Матч</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Последние результаты */}
      <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-extrabold text-base sm:text-lg">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h2>Останні результати ({finished.length})</h2>
        </div>

        {finished.length === 0 ? (
          <p className="text-sm text-zinc-400 py-2">
            Завершених матчів поки немає в базі.
          </p>
        ) : (
          <div className="space-y-2">
            {finished.map((m) => (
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
                  <span className="shrink-0">{formatKyivDateTime(m.scheduled_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}