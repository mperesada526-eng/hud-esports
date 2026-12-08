import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  PandaScoreMatch,
  PandaScorePlayer,
  PandaScoreTeam,
} from '@/lib/pandascore/types';
import { PlayerRosterItem, StreamItem, VideogameType } from '@/types/database';
import { generateMatchSlug, generateTeamSlug } from '@/lib/utils/slug';
import { checkIsUkrainianTeam } from '@/lib/utils/ua-teams';
import { generateMatchSeoText } from '@/lib/utils/seo';

const PANDASCORE_BASE_URL = 'https://api.pandascore.co';

interface SyncStats {
  cs2MatchesProcessed: number;
  dota2MatchesProcessed: number;
  teamsUpserted: number;
  matchesUpserted: number;
  errors: string[];
}

/**
 * Выполняет GET-запрос к PandaScore API с авторизацией
 */
async function fetchPandaScore<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const apiKey = process.env.PANDASCORE_API_KEY;
  if (!apiKey) {
    throw new Error('Відсутній PANDASCORE_API_KEY у змінних оточення');
  }

  const url = new URL(`${PANDASCORE_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `PandaScore API помилка (${response.status}) на ${endpoint}: ${errorText}`
    );
  }

  return response.json() as Promise<T>;
}

/**
 * Загружает матчи (running, upcoming, past) для указанной игры
 */
async function fetchGameMatches(
  apiGameSlug: 'csgo' | 'dota2'
): Promise<PandaScoreMatch[]> {
  const [running, upcoming, past] = await Promise.all([
    fetchPandaScore<PandaScoreMatch[]>(`/${apiGameSlug}/matches/running`, {
      per_page: 50,
    }),
    fetchPandaScore<PandaScoreMatch[]>(`/${apiGameSlug}/matches/upcoming`, {
      per_page: 50,
      sort: 'scheduled_at',
    }),
    fetchPandaScore<PandaScoreMatch[]>(`/${apiGameSlug}/matches/past`, {
      per_page: 40,
      sort: '-end_at',
    }),
  ]);

  // Объединяем и удаляем возможные дубликаты по ID
  const map = new Map<number, PandaScoreMatch>();
  for (const match of [...running, ...upcoming, ...past]) {
    if (match && match.id && match.scheduled_at) {
      map.set(match.id, match);
    }
  }

  return Array.from(map.values());
}

/**
 * Загружает детальные данные команд (включая составы игроков) пачками по 50 штук
 */
async function fetchTeamsWithPlayers(
  apiGameSlug: 'csgo' | 'dota2',
  teamIds: number[]
): Promise<Map<number, PandaScoreTeam>> {
  const teamsMap = new Map<number, PandaScoreTeam>();
  if (teamIds.length === 0) return teamsMap;

  const uniqueIds = Array.from(new Set(teamIds));
  const chunkSize = 50;

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);
    try {
      const teams = await fetchPandaScore<PandaScoreTeam[]>(
        `/${apiGameSlug}/teams`,
        {
          'filter[id]': chunk.join(','),
          per_page: 50,
        }
      );

      for (const team of teams) {
        teamsMap.set(team.id, team);
      }
    } catch (error) {
      console.error(
        `Помилка завантаження команд для ${apiGameSlug}:`,
        error
      );
    }
  }

  return teamsMap;
}

/**
 * Преобразует игроков PandaScore в чистый формат для нашей БД
 */
function mapPlayersToRoster(
  players?: PandaScorePlayer[]
): PlayerRosterItem[] {
  if (!players || !Array.isArray(players)) return [];

  return players
    .filter((p) => p.active !== false)
    .slice(0, 6) // Берем основной состав (5 + возможный тренер/замена)
    .map((p) => ({
      id: p.id,
      name: p.name,
      first_name: p.first_name ?? null,
      last_name: p.last_name ?? null,
      nationality: p.nationality ?? null,
      image_url: p.image_url ?? null,
      role: p.role ?? null,
    }));
}

/**
 * Преобразует стримы PandaScore, отдавая приоритет украинским и официальным трансляциям
 */
function mapStreams(streams?: PandaScoreMatch['streams_list']): StreamItem[] {
  if (!streams || !Array.isArray(streams)) return [];

  const mapped: StreamItem[] = streams
    .filter((s) => Boolean(s.raw_url))
    .map((s) => ({
      language: s.language || 'en',
      raw_url: s.raw_url,
      embed_url: s.embed_url ?? null,
      main: Boolean(s.main),
      official: Boolean(s.official),
    }));

  // Сортируем: сначала 'uk' (украинский), затем официальные/главные, затем остальные
  return mapped.sort((a, b) => {
    if (a.language === 'uk' && b.language !== 'uk') return -1;
    if (b.language === 'uk' && a.language !== 'uk') return 1;
    if (a.main && !b.main) return -1;
    if (b.main && !a.main) return 1;
    return 0;
  });
}

/**
 * Главная функция синхронизации всех матчей и команд CS2 и Dota 2
 */
export async function syncAllMatchesWithPandaScore(): Promise<SyncStats> {
  const supabase = createSupabaseAdminClient();
  const stats: SyncStats = {
    cs2MatchesProcessed: 0,
    dota2MatchesProcessed: 0,
    teamsUpserted: 0,
    matchesUpserted: 0,
    errors: [],
  };

  const disciplines: Array<{
    apiSlug: 'csgo' | 'dota2';
    dbGame: VideogameType;
  }> = [
    { apiSlug: 'csgo', dbGame: 'cs2' },
    { apiSlug: 'dota2', dbGame: 'dota2' },
  ];

  for (const { apiSlug, dbGame } of disciplines) {
    try {
      const matches = await fetchGameMatches(apiSlug);

      if (dbGame === 'cs2') {
        stats.cs2MatchesProcessed = matches.length;
      } else {
        stats.dota2MatchesProcessed = matches.length;
      }

      // Собираем ID всех команд из полученных матчей
      const teamIds: number[] = [];
      const basicTeamsFromMatches = new Map<number, PandaScoreTeam>();

      for (const match of matches) {
        for (const opp of match.opponents || []) {
          if (opp.type === 'Team' && opp.opponent?.id) {
            teamIds.push(opp.opponent.id);
            basicTeamsFromMatches.set(opp.opponent.id, opp.opponent);
          }
        }
      }

      // Загружаем полные данные команд с ростерами
      const detailedTeamsMap = await fetchTeamsWithPlayers(apiSlug, teamIds);

      // Подготавливаем записи команд для upsert в Supabase
      const teamsToUpsert = Array.from(basicTeamsFromMatches.values()).map(
        (basicTeam) => {
          const fullTeam = detailedTeamsMap.get(basicTeam.id) || basicTeam;
          const players = mapPlayersToRoster(fullTeam.players);
          const isUkrainian = checkIsUkrainianTeam(
            fullTeam,
            fullTeam.players || []
          );

          return {
            pandascore_id: fullTeam.id,
            name: fullTeam.name,
            acronym: fullTeam.acronym ?? null,
            slug: generateTeamSlug(fullTeam.name, fullTeam.id),
            image_url: fullTeam.image_url ?? null,
            location: fullTeam.location ?? null,
            videogame: dbGame,
            players,
            is_ukrainian: isUkrainian,
            updated_at: new Date().toISOString(),
          };
        }
      );

      // Сохраняем команды и получаем их внутренние UUID из Supabase
      const teamDbIdMap = new Map<
        number,
        {
          uuid: string;
          slug: string;
          isUkrainian: boolean;
          players: PlayerRosterItem[];
        }
      >();

      if (teamsToUpsert.length > 0) {
        const { data: upsertedTeams, error: teamsError } = await supabase
          .from('teams')
          .upsert(teamsToUpsert, { onConflict: 'pandascore_id' })
          .select('id, pandascore_id, slug, is_ukrainian, players');

        if (teamsError) {
          stats.errors.push(
            `Помилка збереження команд (${dbGame}): ${teamsError.message}`
          );
        } else if (upsertedTeams) {
          stats.teamsUpserted += upsertedTeams.length;
          for (const t of upsertedTeams) {
            teamDbIdMap.set(t.pandascore_id, {
              uuid: t.id,
              slug: t.slug,
              isUkrainian: t.is_ukrainian,
              players: (t.players as PlayerRosterItem[]) || [],
            });
          }
        }
      }

      // Подготавливаем матчи для upsert в Supabase
      const matchesToUpsert = matches.map((match) => {
        const opp1 = match.opponents?.[0]?.opponent ?? null;
        const opp2 = match.opponents?.[1]?.opponent ?? null;

        const team1Name = opp1?.name || 'TBD';
        const team2Name = opp2?.name || 'TBD';

        const team1Info = opp1 ? teamDbIdMap.get(opp1.id) : undefined;
        const team2Info = opp2 ? teamDbIdMap.get(opp2.id) : undefined;

        // Извлекаем счет каждой команды из массива results
        const team1Result = opp1
          ? match.results?.find((r) => r.team_id === opp1.id)
          : undefined;
        const team2Result = opp2
          ? match.results?.find((r) => r.team_id === opp2.id)
          : undefined;

        const team1Score = team1Result?.score ?? 0;
        const team2Score = team2Result?.score ?? 0;

        const team1Roster = team1Info?.players || [];
        const team2Roster = team2Info?.players || [];

        const hasUkrainianTeam = Boolean(
          team1Info?.isUkrainian || team2Info?.isUkrainian
        );

        const seoDescription = generateMatchSeoText({
          team1Name,
          team2Name,
          videogame: dbGame,
          leagueName: match.league?.name || 'Турнір',
          serieName: match.serie?.full_name || match.serie?.name || null,
          scheduledAt: match.scheduled_at,
          numberOfGames: match.number_of_games || 1,
          status: match.status,
          team1Score,
          team2Score,
          team1Roster,
          team2Roster,
        });

        return {
          pandascore_id: match.id,
          slug: generateMatchSlug(team1Name, team2Name, match.id),
          videogame: dbGame,
          status: match.status,
          scheduled_at: match.scheduled_at,
          begin_at: match.begin_at ?? null,
          end_at: match.end_at ?? null,
          number_of_games: match.number_of_games || 1,
          league_name: match.league?.name || 'Кіберспортивний турнір',
          league_image_url: match.league?.image_url ?? null,
          serie_name: match.serie?.full_name || match.serie?.name || null,
          tournament_name: match.tournament?.name ?? null,
          team1_id: team1Info?.uuid ?? null,
          team1_pandascore_id: opp1?.id ?? null,
          team1_name: team1Name,
          team1_acronym: opp1?.acronym ?? null,
          team1_slug:
            team1Info?.slug ??
            (opp1 ? generateTeamSlug(opp1.name, opp1.id) : null),
          team1_logo: opp1?.image_url ?? null,
          team1_score: team1Score,
          team2_id: team2Info?.uuid ?? null,
          team2_pandascore_id: opp2?.id ?? null,
          team2_name: team2Name,
          team2_acronym: opp2?.acronym ?? null,
          team2_slug:
            team2Info?.slug ??
            (opp2 ? generateTeamSlug(opp2.name, opp2.id) : null),
          team2_logo: opp2?.image_url ?? null,
          team2_score: team2Score,
          winner_pandascore_id: match.winner_id ?? null,
          has_ukrainian_team: hasUkrainianTeam,
          streams: mapStreams(match.streams_list),
          rosters: {
            team1: team1Roster,
            team2: team2Roster,
          },
          seo_description: seoDescription,
          updated_at: new Date().toISOString(),
        };
      });

      if (matchesToUpsert.length > 0) {
        const { error: matchesError } = await supabase
          .from('matches')
          .upsert(matchesToUpsert, { onConflict: 'pandascore_id' });

        if (matchesError) {
          stats.errors.push(
            `Помилка збереження матчів (${dbGame}): ${matchesError.message}`
          );
        } else {
          stats.matchesUpserted += matchesToUpsert.length;
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Невідома помилка синхронізації';
      stats.errors.push(`[${dbGame.toUpperCase()}] ${message}`);
    }
  }

  return stats;
}