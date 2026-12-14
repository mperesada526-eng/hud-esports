import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Calendar,
  Clock,
  Trophy,
  Users,
  ChevronRight,
  FileText,
  User,
} from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MatchRecord, PlayerRosterItem } from '@/types/database';
import {
  formatKyivDateTime,
  formatKyivShortDate,
  formatKyivTime,
} from '@/lib/utils/date';
import { generateMatchSeoText } from '@/lib/utils/seo';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { StreamPlayer } from '@/components/matches/StreamPlayer';
import { MatchVoteWidget } from '@/components/matches/MatchVoteWidget';
import { MatchH2HBlock, H2HMatchItem } from '@/components/matches/MatchH2HBlock';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { slugify } from '@/lib/utils/slug';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface MatchPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getMatchBySlug(slug: string): Promise<MatchRecord | null> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !data) {
    return null;
  }

  return data as MatchRecord;
}


async function getMatchH2HAndForm(match: MatchRecord): Promise<{ h2hMatches: H2HMatchItem[]; team1Form: H2HMatchItem[]; team2Form: H2HMatchItem[] }> {
  if (match.videogame === 'fortnite') return { h2hMatches: [], team1Form: [], team2Form: [] };
  const supabase = createSupabaseServerClient();
  const t1 = match.team1_name.replace(/,/g, '');
  const t2 = match.team2_name.replace(/,/g, '');
  const [t1Res, t2Res] = await Promise.all([
    supabase.from('matches').select('id, slug, scheduled_at, league_name, team1_name, team1_score, team2_name, team2_score').eq('videogame', match.videogame).eq('status', 'finished').neq('id', match.id).or(`team1_name.ilike.${t1},team2_name.ilike.${t1}`).order('scheduled_at', { ascending: false }).limit(20),
    supabase.from('matches').select('id, slug, scheduled_at, league_name, team1_name, team1_score, team2_name, team2_score').eq('videogame', match.videogame).eq('status', 'finished').neq('id', match.id).or(`team1_name.ilike.${t2},team2_name.ilike.${t2}`).order('scheduled_at', { ascending: false }).limit(20),
  ]);
  const t1All = (t1Res.data || []) as H2HMatchItem[];
  const t2All = (t2Res.data || []) as H2HMatchItem[];
  const lowerT2 = match.team2_name.toLowerCase();
  const h2hMatches = t1All.filter((m) => m.team1_name.toLowerCase() === lowerT2 || m.team2_name.toLowerCase() === lowerT2).slice(0, 6);
  return { h2hMatches, team1Form: t1All.slice(0, 5), team2Form: t2All.slice(0, 5) };
}

export async function generateMetadata({
  params,
}: MatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);

  if (!match) {
    return {
      title: 'Матч не знайдено',
    };
  }

  const gameLabel = match.videogame === 'cs2' ? 'CS2' : 'Dota 2';
  const shortDate = formatKyivShortDate(match.scheduled_at);
  const title = `${match.team1_name} — ${match.team2_name} дивитись онлайн, розклад та статистика матчу (${gameLabel}, ${shortDate})`;
  const description =
    match.seo_description ||
    `Дивитись онлайн матч ${match.team1_name} проти ${match.team2_name} з ${gameLabel} на турнірі ${match.league_name}. Склади команд, рахунок та час початку за Києвом.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
  };
}

function RosterCard({
  teamName,
  teamSlug,
  teamLogo,
  players,
}: {
  teamName: string;
  teamSlug: string | null;
  teamLogo: string | null;
  players: PlayerRosterItem[];
}) {
  return (
    <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-5 flex flex-col">
      {/* Заголовок команды */}
      <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-zinc-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <TeamLogo src={teamLogo} alt={teamName} size={32} />
          {teamSlug ? (
            <Link
              href={`/team/${teamSlug}`}
              className="font-bold text-base text-white hover:text-emerald-400 transition-colors truncate"
            >
              {teamName}
            </Link>
          ) : (
            <span className="font-bold text-base text-white truncate">
              {teamName}
            </span>
          )}
        </div>
        {teamSlug && (
          <Link
            href={`/team/${teamSlug}`}
            className="text-xs text-zinc-400 hover:text-emerald-400 transition-colors shrink-0"
          >
            Профіль →
          </Link>
        )}
      </div>

      {/* Список игроков */}
      {players && players.length > 0 ? (
        <ul className="space-y-2.5">
          {players.map((player) => {
            const isUa = player.nationality?.toUpperCase() === 'UA';
            const fullName = [player.first_name, player.last_name]
              .filter(Boolean)
              .join(' ');

            return (
              <li
                key={player.id}
                className={`flex items-center justify-between p-2.5 rounded-xl border ${
                  isUa
                    ? 'bg-blue-500/10 border-yellow-400/30'
                    : 'bg-zinc-900/70 border-zinc-800/70'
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
                        <span
                          title="Гравець з України"
                          className="text-xs leading-none"
                        >
                          🇺🇦
                        </span>
                      )}
                    </div>
                    {fullName && (
                      <p className="text-xs text-zinc-500 truncate">
                        {fullName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {player.role && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 capitalize">
                      {player.role}
                    </span>
                  )}
                  {player.nationality && (
                    <span className="text-xs font-mono uppercase text-zinc-400 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                      {player.nationality}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="py-8 text-center text-sm text-zinc-500">
          Склад команди уточнюється перед початком матчу
        </div>
      )}
    </div>
  );
}

export default async function MatchPage({ params }: MatchPageProps) {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);

  if (!match) {
    notFound();
  }

  const isLive = match.status === 'running';
  const isFinished = match.status === 'finished';
  const isCs2 = match.videogame === 'cs2';
  const isFortnite = match.videogame === 'fortnite';

  const team1Roster = match.rosters?.team1 || [];
  const team2Roster = match.rosters?.team2 || [];
  const allFortnitePlayers = [...team1Roster, ...team2Roster];

  const seoParagraph = isFortnite
    ? `Офіційний турнір з дисципліни Fortnite — ${match.team1_name} в рамках серії ${match.league_name} (${match.serie_name || 'Battle Royale'}). Старт змагань заплановано на ${formatKyivDateTime(match.scheduled_at)} за київським часом. Дивіться пряму трансляцію лобі, стежте за виступами українських та світових про-гравців FNCS на кіберспортивному порталі HUD.UA.`
    : match.seo_description ||
      generateMatchSeoText({
        team1Name: match.team1_name,
        team2Name: match.team2_name,
        videogame: match.videogame,
        leagueName: match.league_name,
        serieName: match.serie_name,
        scheduledAt: match.scheduled_at,
        numberOfGames: match.number_of_games,
        status: match.status,
        team1Score: match.team1_score,
        team2Score: match.team2_score,
        team1Roster,
        team2Roster,
      });

  // JSON-LD микроразметка для Google SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${match.team1_name} vs ${match.team2_name}`,
    startDate: match.scheduled_at,
    sport: isCs2 ? 'Counter-Strike 2' : isFortnite ? 'Fortnite' : 'Dota 2',
    competitor: [
      { '@type': 'SportsTeam', name: match.team1_name },
      { '@type': 'SportsTeam', name: match.team2_name },
    ],
    location: {
      '@type': 'VirtualLocation',
      name: match.league_name,
    },
  };

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
          href={`/?game=${match.videogame}`}
          className="hover:text-emerald-400 transition-colors"
        >
          {isCs2 ? 'CS2' : isFortnite ? 'Fortnite' : 'Dota 2'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 truncate max-w-[240px] sm:max-w-md">
          {match.team1_name} — {match.team2_name}
        </span>
      </nav>

      {/* Главная карточка табло матча */}
      <section className="rounded-2xl bg-gradient-to-b from-zinc-900 to-[#18181b] border border-zinc-800 p-5 sm:p-8 shadow-xl">
        {/* Турнир и дисциплина */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-6 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider ${
                isCs2
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : isFortnite ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}
            >
              {isCs2 ? 'Counter-Strike 2' : isFortnite ? 'Fortnite' : 'Dota 2'}
            </span>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-200">
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {match.league_name}
                {match.serie_name ? ` • ${match.serie_name}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              {formatKyivDateTime(match.scheduled_at)} (Київ)
            </span>
            <span className="font-bold text-zinc-300 bg-zinc-800 px-2.5 py-1.5 rounded-lg">
              {isFortnite ? 'BATTLE ROYALE' : `BO${match.number_of_games}`}
            </span>
          </div>
        </div>

        {/* Противостояние команд и счет */}
        {isFortnite ? (
          <div className="py-8 flex flex-col items-center text-center gap-4">
            <div className="p-4 rounded-2xl bg-zinc-950/90 border border-purple-500/30 shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)]">
              <TeamLogo src={match.team1_logo} alt={match.team1_name} size={72} />
            </div>
            <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider">
              {isLive ? 'LIVE турнір триває' : isFinished ? 'Турнір завершено' : `Старт лобі о ${formatKyivTime(match.scheduled_at)}`}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {match.team1_name}
            </h2>
            <p className="text-sm text-zinc-400">
              Офіційний турнір Fortnite Competitive • Формат Battle Royale (EU Lobby)
            </p>
          </div>
        ) : (
          <div className="py-8 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6 sm:gap-8">
          {/* Команда 1 */}
          <div className="flex flex-col items-center text-center gap-3">
            {(match.team1_slug || slugify(match.team1_name)) ? (
              <Link
                href={`/team/${(match.team1_slug || slugify(match.team1_name))}`}
                className="group flex flex-col items-center gap-3"
              >
                <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800 group-hover:border-emerald-500/50 transition-colors">
                  <TeamLogo
                    src={match.team1_logo}
                    alt={match.team1_name}
                    size={64}
                  />
                </div>
                <span className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                  {match.team1_name}
                </span>
              </Link>
            ) : (
              <>
                <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800">
                  <TeamLogo
                    src={match.team1_logo}
                    alt={match.team1_name}
                    size={64}
                  />
                </div>
                <span className="text-xl sm:text-2xl font-extrabold text-white">
                  {match.team1_name}
                </span>
              </>
            )}
          </div>

          {/* Центральный блок счета */}
          <div className="flex flex-col items-center justify-center">
            {isLive && (
              <span className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-extrabold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE зараз
              </span>
            )}
            {isFinished && (
              <span className="mb-2 px-3 py-1 rounded-full bg-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                Матч завершено
              </span>
            )}
            {!isLive && !isFinished && (
              <span className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                Початок о {formatKyivTime(match.scheduled_at)}
              </span>
            )}

            <div className="px-6 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-4 text-3xl sm:text-5xl font-black tracking-tight">
              <span
                className={
                  isFinished && match.team1_score > match.team2_score
                    ? 'text-emerald-400'
                    : 'text-white'
                }
              >
                {match.team1_score}
              </span>
              <span className="text-zinc-600 text-2xl sm:text-3xl">:</span>
              <span
                className={
                  isFinished && match.team2_score > match.team1_score
                    ? 'text-emerald-400'
                    : 'text-white'
                }
              >
                {match.team2_score}
              </span>
            </div>
          </div>

          {/* Команда 2 */}
          <div className="flex flex-col items-center text-center gap-3">
            {(match.team2_slug || slugify(match.team2_name)) ? (
              <Link
                href={`/team/${(match.team2_slug || slugify(match.team2_name))}`}
                className="group flex flex-col items-center gap-3"
              >
                <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800 group-hover:border-emerald-500/50 transition-colors">
                  <TeamLogo
                    src={match.team2_logo}
                    alt={match.team2_name}
                    size={64}
                  />
                </div>
                <span className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                  {match.team2_name}
                </span>
              </Link>
            ) : (
              <>
                <div className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800">
                  <TeamLogo
                    src={match.team2_logo}
                    alt={match.team2_name}
                    size={64}
                  />
                </div>
                <span className="text-xl sm:text-2xl font-extrabold text-white">
                  {match.team2_name}
                </span>
              </>
            )}
          </div>
        </div>
        )}


        {/* H1 SEO заголовок матча */}
        <h1 className="text-center text-base sm:text-lg font-bold text-zinc-300 pt-4 border-t border-zinc-800/80">
          {isFortnite
            ? `${match.team1_name}: дивитись онлайн, розклад та учасники турніру (Fortnite)`
            : `${match.team1_name} — ${match.team2_name}: дивитись онлайн, розклад та статистика матчу (${isCs2 ? 'CS2' : 'Dota 2'})`}
        </h1>
      </section>

      {/* Основная сетка: Левая колонка (Плеер + Составы + SEO) и Правая колонка (Реклама) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          {/* Встроенный плеер трансляций */}
          <StreamPlayer
            streams={match.streams}
            team1Name={match.team1_name}
            team2Name={match.team2_name}
            videogame={match.videogame}
            status={match.status}
          />

          {/* Составы команд / Топ-учасники Fortnite */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {isFortnite ? 'Топ-учасники турніру (FNCS Lobby)' : 'Склади команд'}
              </h2>
            </div>

            {isFortnite ? (
              <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-zinc-800/80">
                  <div className="flex items-center gap-3">
                    <TeamLogo src={match.team1_logo} alt={match.team1_name} size={32} />
                    <div>
                      <div className="font-bold text-base text-white">
                        {match.league_name} • Популярні гравці лобі
                      </div>
                      <div className="text-xs text-zinc-400">
                        Формат: Battle Royale • Слідкуйте за українськими гравцями на турнірі
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                    {allFortnitePlayers.length} Pro Players
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allFortnitePlayers.map((player) => {
                    const isUa = player.nationality?.toUpperCase() === 'UA';
                    const fullName = [player.first_name, player.last_name].filter(Boolean).join(' ');

                    return (
                      <div
                        key={player.id}
                        className={`flex items-center justify-between p-3 rounded-xl border ${
                          isUa
                            ? 'bg-blue-500/10 border-yellow-400/30'
                            : 'bg-zinc-900/70 border-zinc-800/70'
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

                        <div className="flex items-center gap-1.5 shrink-0">
                          {player.role && (
                            <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                              {player.role}
                            </span>
                          )}
                          {player.nationality && (
                            <span className="text-xs font-mono uppercase text-zinc-400 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                              {player.nationality}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <RosterCard
                  teamName={match.team1_name}
                  teamSlug={(match.team1_slug || slugify(match.team1_name))}
                  teamLogo={match.team1_logo}
                  players={team1Roster}
                />
                <RosterCard
                  teamName={match.team2_name}
                  teamSlug={(match.team2_slug || slugify(match.team2_name))}
                  teamLogo={match.team2_logo}
                  players={team2Roster}
                />
              </div>
            )}
          </section>

          {/* SEO-описание матча на украинском языке */}
          <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                {isFortnite ? `Анонс та огляд турніру ${match.team1_name}` : `Анонс та огляд матчу ${match.team1_name} — ${match.team2_name}`}
              </h2>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {seoParagraph}
            </p>
          </section>
        </div>

        {/* Боковая колонка с рекламным плейсхолдером */}
        <aside className="space-y-6 lg:sticky lg:top-20">
          <AdBanner slot="match-sidebar" />
        </aside>
      </div>
    </div>
  );
}