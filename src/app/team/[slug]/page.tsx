import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Users,
  Calendar,
  CheckCircle2,
  ChevronRight,
  MapPin,
  User,
} from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MatchRecord, TeamRecord } from '@/types/database';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { MatchCard } from '@/components/matches/MatchCard';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface TeamPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getTeamWithMatches(slug: string): Promise<{
  team: TeamRecord | null;
  matches: MatchRecord[];
}> {
  const supabase = createSupabaseServerClient();

  const { data: teamData, error: teamError } = await supabase
    .from('teams')
    .select('*')
    .eq('slug', slug)
    .single();

  if (teamError || !teamData) {
    return { team: null, matches: [] };
  }

  const team = teamData as TeamRecord;

  const { data: matchesData, error: matchesError } = await supabase
    .from('matches')
    .select('*')
    .or(`team1_slug.eq.${slug},team2_slug.eq.${slug}`)
    .in('status', ['running', 'not_started', 'finished'])
    .order('scheduled_at', { ascending: false })
    .limit(50);

  if (matchesError) {
    console.error('Помилка завантаження матчів команди:', matchesError.message);
    return { team, matches: [] };
  }

  return {
    team,
    matches: (matchesData as MatchRecord[]) || [],
  };
}

export async function generateMetadata({
  params,
}: TeamPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { team } = await getTeamWithMatches(slug);

  if (!team) {
    return {
      title: 'Команду не знайдено',
    };
  }

  const gameLabel = team.videogame === 'cs2' ? 'CS2' : 'Dota 2';
  const acronymPart = team.acronym ? ` (${team.acronym})` : '';
  const title = `${team.name}${acronymPart} — склад команди, розклад матчів та результати (${gameLabel})`;
  const description = `Актуальний склад команди ${team.name} з ${gameLabel}, розклад найближчих ігор за київським часом, результати останніх матчів та прямі трансляції.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { slug } = await params;
  const { team, matches } = await getTeamWithMatches(slug);

  if (!team) {
    notFound();
  }

  const isCs2 = team.videogame === 'cs2';

  const upcomingAndLiveMatches = matches
    .filter((m) => m.status === 'running' || m.status === 'not_started')
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
    );

  const pastMatches = matches
    .filter((m) => m.status === 'finished')
    .sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
    );

  // Подсчет побед/поражений по доступным завершенным матчам
  let wins = 0;
  let losses = 0;

  for (const m of pastMatches) {
    const isTeam1 = m.team1_pandascore_id === team.pandascore_id;
    const teamScore = isTeam1 ? m.team1_score : m.team2_score;
    const oppScore = isTeam1 ? m.team2_score : m.team1_score;

    if (
      m.winner_pandascore_id === team.pandascore_id ||
      teamScore > oppScore
    ) {
      wins += 1;
    } else if (oppScore > teamScore) {
      losses += 1;
    }
  }

  return (
    <div className="space-y-6">
      {/* Верхний горизонтальный баннер */}
      <AdBanner slot="top-leaderboard" />

      {/* Хлебные крошки */}
      <nav
        aria-label="Навігація"
        className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400"
      >
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          Головна
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <Link
          href={`/?game=${team.videogame}`}
          className="hover:text-emerald-400 transition-colors"
        >
          {isCs2 ? 'CS2' : 'Dota 2'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300">{team.name}</span>
      </nav>

      {/* Карточка профиля команды */}
      <section className="rounded-2xl bg-gradient-to-r from-zinc-900 via-[#18181b] to-zinc-900 border border-zinc-800 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 text-center sm:text-left">
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-inner">
              <TeamLogo src={team.image_url} alt={team.name} size={72} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider ${
                    isCs2
                      ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                      : 'bg-red-500/15 text-red-400 border border-red-500/30'
                  }`}
                >
                  {isCs2 ? 'Counter-Strike 2' : 'Dota 2'}
                </span>

                {team.is_ukrainian && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-gradient-to-r from-blue-500/20 to-yellow-500/20 border border-yellow-400/30 text-xs font-semibold text-yellow-200">
                    🇺🇦 Українська команда
                  </span>
                )}

                {team.location && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800 text-xs text-zinc-300 uppercase">
                    <MapPin className="w-3 h-3 text-zinc-400" />
                    {team.location}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {team.name}{' '}
                {team.acronym && (
                  <span className="text-zinc-500 font-bold">
                    [{team.acronym}]
                  </span>
                )}
              </h1>

              <p className="text-sm text-zinc-400 max-w-xl">
                Офіційний профіль команди {team.name} у дисципліні{' '}
                {isCs2 ? 'CS2' : 'Dota 2'}: поточний склад гравців, розклад
                найближчих ігор та статистика результатів.
              </p>
            </div>
          </div>

          {/* Мини-статистика побед/поражений */}
          <div className="flex items-center gap-3 bg-zinc-950/90 border border-zinc-800 rounded-xl p-3.5 shrink-0">
            <div className="text-center px-3">
              <div className="text-xl font-black text-emerald-400">{wins}</div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Перемог
              </div>
            </div>
            <div className="w-px h-8 bg-zinc-800" />
            <div className="text-center px-3">
              <div className="text-xl font-black text-zinc-300">{losses}</div>
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Поразок
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Текущий ростер (состав) команды */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Поточний склад {team.name}
          </h2>
        </div>

        {team.players && team.players.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {team.players.map((player) => {
              const isUa = player.nationality?.toUpperCase() === 'UA';
              const fullName = [player.first_name, player.last_name]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={player.id}
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                    isUa
                      ? 'bg-blue-500/10 border-yellow-400/35'
                      : 'bg-[#18181b] border-zinc-800/90'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isUa && <span title="Україна">🇺🇦</span>}
                      {player.nationality && (
                        <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400">
                          {player.nationality}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="font-extrabold text-base text-white truncate">
                      {player.name}
                    </div>
                    <div className="text-xs text-zinc-400 truncate mt-0.5">
                      {fullName || 'Гравець основного складу'}
                    </div>
                    {player.role && (
                      <span className="inline-block mt-2 text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 capitalize">
                        {player.role}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-6 text-sm text-zinc-400">
            Інформація про активний ростер команди оновлюється.
          </div>
        )}
      </section>

      {/* Расписание ближайших и лайв матчей команды */}
      <section className="space-y-3.5 pt-2">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-orange-400" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Найближчі матчі {team.name}
          </h2>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
            {upcomingAndLiveMatches.length}
          </span>
        </div>

        {upcomingAndLiveMatches.length > 0 ? (
          <div className="space-y-2.5">
            {upcomingAndLiveMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-6 text-sm text-zinc-400">
            Наразі у команди {team.name} немає запланованих матчів у розкладі.
          </div>
        )}
      </section>

      {/* Последние результаты команды */}
      <section className="space-y-3.5 pt-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-zinc-400" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Останні результати {team.name}
          </h2>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
            {pastMatches.length}
          </span>
        </div>

        {pastMatches.length > 0 ? (
          <div className="space-y-2.5">
            {pastMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#18181b] border border-zinc-800 p-6 text-sm text-zinc-400">
            Історія завершених матчів поки що порожня.
          </div>
        )}
      </section>
    </div>
  );
}