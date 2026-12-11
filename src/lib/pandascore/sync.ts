import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { PandaScoreMatch, PandaScoreTeam } from './types';
import { PlayerRosterItem } from '@/types/database';
import { slugify } from '@/lib/utils/slug';
import { syncFortniteTournaments } from '@/lib/fortnite/sync';

const PANDASCORE_BASE_URL = 'https://api.pandascore.co';

// РР·РІРµСЃС‚РЅС‹Рµ СѓРєСЂР°РёРЅСЃРєРёРµ РєРёР±РµСЂСЃРїРѕСЂС‚РёРІРЅС‹Рµ РѕСЂРіР°РЅРёР·Р°С†РёРё (РІ РЅРёР¶РЅРµРј СЂРµРіРёСЃС‚СЂРµ РґР»СЏ РїРѕРёСЃРєР°)
const UKRAINIAN_ORG_KEYWORDS = [
  'natus vincere',
  'navi',
  'monte',
  'b8',
  'passion ua',
  'favbet',
  'kono',
  'lazer cats',
  'tnc',
  'ikla',
  'leo team',
  'the chosen few',
];

type GameSlug = 'csgo' | 'dota2';
type DbVideogame = 'cs2' | 'dota2';

/**
 * Р’С‹РїРѕР»РЅСЏРµС‚ Р°РІС‚РѕСЂРёР·РѕРІР°РЅРЅС‹Р№ GET-Р·Р°РїСЂРѕСЃ Рє PandaScore API
 */
async function fetchPandaScore<T>(endpoint: string): Promise<T> {
  const apiKey = process.env.PANDASCORE_API_KEY;
  if (!apiKey) {
    throw new Error('PANDASCORE_API_KEY РЅРµ Р·Р°РґР°РЅ РІ РїРµСЂРµРјРµРЅРЅС‹С… РѕРєСЂСѓР¶РµРЅРёСЏ');
  }

  const response = await fetch(`${PANDASCORE_BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `PandaScore API РѕС€РёР±РєР° (${response.status}) РґР»СЏ ${endpoint}: ${errorText}`
    );
  }

  return response.json() as Promise<T>;
}

/**
 * РџСЂРѕРІРµСЂСЏРµС‚, СЏРІР»СЏРµС‚СЃСЏ Р»Рё РєРѕРјР°РЅРґР° СѓРєСЂР°РёРЅСЃРєРѕР№ РїРѕ РЅР°Р·РІР°РЅРёСЋ, С‚РµРіСѓ, Р»РѕРєР°С†РёРё РёР»Рё РёРіСЂРѕРєР°Рј
 */
function checkIsUkrainianTeam(
  team?: PandaScoreTeam | null,
  roster?: PlayerRosterItem[]
): boolean {
  if (!team) return false;

  const nameLower = (team.name || '').toLowerCase();
  const acronymLower = (team.acronym || '').toLowerCase();
  const locationUpper = (team.location || '').toUpperCase();

  // 1. РџСЂРѕРІРµСЂРєР° РїРѕ СЃС‚СЂР°РЅРµ РѕСЂРіР°РЅРёР·Р°С†РёРё
  if (locationUpper === 'UA') return true;

  // 2. РџСЂРѕРІРµСЂРєР° РїРѕ РЅР°Р·РІР°РЅРёСЋ РёР»Рё С‚РµРіСѓ РёР·РІРµСЃС‚РЅС‹С… СѓРєСЂР°РёРЅСЃРєРёС… РєР»СѓР±РѕРІ
  const isKnownOrg = UKRAINIAN_ORG_KEYWORDS.some(
    (kw) => nameLower.includes(kw) || acronymLower === kw
  );
  if (isKnownOrg) return true;

  // 3. РџСЂРѕРІРµСЂРєР° РїРѕ РЅР°Р»РёС‡РёСЋ СѓРєСЂР°РёРЅСЃРєРёС… РёРіСЂРѕРєРѕРІ РІ СЃРѕСЃС‚Р°РІРµ (С…РѕС‚СЏ Р±С‹ 2 РёРіСЂРѕРєР° СЃ С„Р»Р°РіРѕРј UA)
  if (roster && roster.length > 0) {
    const uaPlayersCount = roster.filter(
      (p) => (p.nationality || '').toUpperCase() === 'UA'
    ).length;
    if (uaPlayersCount >= 2) return true;
  }

  return false;
}

/**
 * РџСЂРµРѕР±СЂР°Р·СѓРµС‚ РјР°СЃСЃРёРІ РёРіСЂРѕРєРѕРІ PandaScore РІ РєРѕРјРїР°РєС‚РЅС‹Р№ С„РѕСЂРјР°С‚ РґР»СЏ JSONB
 */
function mapPlayersToRoster(team?: PandaScoreTeam | null): PlayerRosterItem[] {
  if (!team?.players || !Array.isArray(team.players)) return [];

  return team.players.map((player) => ({
    id: player.id,
    name: player.name,
    first_name: player.first_name || null,
    last_name: player.last_name || null,
    nationality: player.nationality || null,
    role: player.role || null,
    image_url: player.image_url || null,
  }));
}

/**
 * Р’С‹Р±РёСЂР°РµС‚ Р»СѓС‡С€СѓСЋ РґРѕСЃС‚СѓРїРЅСѓСЋ РѕС„РёС†РёР°Р»СЊРЅСѓСЋ С‚СЂР°РЅСЃР»СЏС†РёСЋ (РїСЂРёРѕСЂРёС‚РµС‚: UK/UA -> EN -> Р»СЋР±Р°СЏ РѕС„РёС†РёР°Р»СЊРЅР°СЏ)
 */
function extractBestStream(
  streamsList: PandaScoreMatch['streams_list']
): { url: string | null; language: string | null } {
  if (!streamsList || streamsList.length === 0) {
    return { url: null, language: null };
  }

  const ukStream = streamsList.find(
    (s) =>
      (s.language === 'uk' || s.language === 'ua') &&
      (s.embed_url || s.raw_url)
  );
  if (ukStream) {
    return {
      url: ukStream.embed_url || ukStream.raw_url,
      language: ukStream.language,
    };
  }

  const enStream = streamsList.find(
    (s) => s.language === 'en' && (s.embed_url || s.raw_url)
  );
  if (enStream) {
    return {
      url: enStream.embed_url || enStream.raw_url,
      language: enStream.language,
    };
  }

  const mainStream = streamsList.find((s) => s.main && (s.embed_url || s.raw_url));
  if (mainStream) {
    return {
      url: mainStream.embed_url || mainStream.raw_url,
      language: mainStream.language,
    };
  }

  const anyStream = streamsList.find((s) => s.embed_url || s.raw_url);
  return {
    url: anyStream?.embed_url || anyStream?.raw_url || null,
    language: anyStream?.language || null,
  };
}

/**
 * Р“РµРЅРµСЂРёСЂСѓРµС‚ SEO-РґСЂСѓР¶РµСЃС‚РІРµРЅРЅС‹Р№ Рё СѓРЅРёРєР°Р»СЊРЅС‹Р№ slug РґР»СЏ РјР°С‚С‡Р°
 */
function buildMatchSlug(
  team1Name: string,
  team2Name: string,
  matchId: number
): string {
  const t1 = slugify(team1Name || 'tbd');
  const t2 = slugify(team2Name || 'tbd');
  return `${t1}-vs-${t2}-${matchId}`;
}

/**
 * РЎРѕС…СЂР°РЅСЏРµС‚ РёР»Рё РѕР±РЅРѕРІР»СЏРµС‚ РєРѕРјР°РЅРґС‹ Рё РёС… Р°РєС‚СѓР°Р»СЊРЅС‹Рµ СЃРѕСЃС‚Р°РІС‹ РІ С‚Р°Р±Р»РёС†Рµ `teams`
 */
async function upsertTeamsFromMatches(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  matches: PandaScoreMatch[],
  videogame: DbVideogame
) {
  const teamsMap = new Map<number, PandaScoreTeam>();

  for (const match of matches) {
    for (const opp of match.opponents || []) {
      if (opp.opponent && opp.opponent.id) {
        const existing = teamsMap.get(opp.opponent.id);
        if (
          !existing ||
          (opp.opponent.players?.length || 0) > (existing.players?.length || 0)
        ) {
          teamsMap.set(opp.opponent.id, opp.opponent);
        }
      }
    }
  }

  const teamRows = Array.from(teamsMap.values()).map((team) => {
    const roster = mapPlayersToRoster(team);
    return {
      pandascore_id: team.id,
      slug: `${slugify(team.name)}-${team.id}`,
      name: team.name,
      acronym: team.acronym || null,
      logo_url: team.image_url || null,
      location: team.location || null,
      videogame,
      is_ukrainian: checkIsUkrainianTeam(team, roster),
      roster,
      updated_at: new Date().toISOString(),
    };
  });

  if (teamRows.length > 0) {
    const { error } = await supabase
      .from('teams')
      .upsert(teamRows, { onConflict: 'pandascore_id' });

    if (error) {
      console.error(`РћС€РёР±РєР° РїСЂРё upsert РєРѕРјР°РЅРґ (${videogame}):`, error.message);
    }
  }
}

/**
 * Р“Р»Р°РІРЅР°СЏ С„СѓРЅРєС†РёСЏ СЃРёРЅС…СЂРѕРЅРёР·Р°С†РёРё РјР°С‚С‡РµР№ CS2 Рё Dota 2 СЃ PandaScore РІ Supabase
 */
export async function syncAllMatchesWithPandaScore(): Promise<{
  cs2Synced: number;
  dota2Synced: number;
  errors: string[];
}> {
  const supabase = createSupabaseAdminClient();
  const stats = {
    cs2Synced: 0,
    dota2Synced: 0,
    errors: [] as string[],
  };

  const games: { apiSlug: GameSlug; dbSlug: DbVideogame }[] = [
    { apiSlug: 'csgo', dbSlug: 'cs2' },
    { apiSlug: 'dota2', dbSlug: 'dota2' },
  ];

  // Р’СЂРµРјРµРЅРЅРѕРµ РѕРєРЅРѕ РґР»СЏ upcoming: РѕС‚ -1 С‡Р°СЃР° РґРѕ +14 РґРЅРµР№
  const upcomingFromIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const upcomingToIso = new Date(
    Date.now() + 14 * 24 * 60 * 60 * 1000
  ).toISOString();

  for (const { apiSlug, dbSlug } of games) {
    try {
      // 0. Р”РѕСЃС‚Р°РµРј РёР· РЅР°С€РµР№ Р‘Р” РІСЃРµ РјР°С‚С‡Рё, РєРѕС‚РѕСЂС‹Рµ СЃРµР№С‡Р°СЃ РІРёСЃСЏС‚ РІ СЃС‚Р°С‚СѓСЃРµ running
      const { data: dbRunningRows } = await supabase
        .from('matches')
        .select('pandascore_id')
        .eq('videogame', dbSlug)
        .eq('status', 'running');

      const trackedRunningIds = (dbRunningRows || [])
        .map((r) => r.pandascore_id)
        .filter(Boolean);

      // РџР°СЂР°Р»Р»РµР»СЊРЅРѕ Р·Р°РїСЂР°С€РёРІР°РµРј running, Р°РєС‚СѓР°Р»СЊРЅС‹Р№ upcoming (СЃ С„РёР»СЊС‚СЂРѕРј РґР°С‚), past Рё trackedRunningIds
      const [running, upcoming, past, trackedFresh] = await Promise.all([
        fetchPandaScore<PandaScoreMatch[]>(
          `/${apiSlug}/matches/running?page[size]=50`
        ),
        fetchPandaScore<PandaScoreMatch[]>(
          `/${apiSlug}/matches/upcoming?range[scheduled_at]=${upcomingFromIso},${upcomingToIso}&sort=scheduled_at&page[size]=50`
        ),
        fetchPandaScore<PandaScoreMatch[]>(
          `/${apiSlug}/matches/past?sort=-end_at&page[size]=100`
        ),
        trackedRunningIds.length > 0
          ? fetchPandaScore<PandaScoreMatch[]>(
              `/matches?filter[id]=${trackedRunningIds.slice(0, 50).join(',')}&page[size]=50`
            )
          : Promise.resolve([] as PandaScoreMatch[]),
      ]);

      const uniqueMatchesMap = new Map<number, PandaScoreMatch>();
      for (const m of [...running, ...upcoming, ...past, ...trackedFresh]) {
        uniqueMatchesMap.set(m.id, m);
      }

      const allMatches = Array.from(uniqueMatchesMap.values());

      // 1. РћР±РЅРѕРІР»СЏРµРј СЃРїСЂР°РІРѕС‡РЅРёРє РєРѕРјР°РЅРґ Рё СЃРѕСЃС‚Р°РІРѕРІ
      await upsertTeamsFromMatches(supabase, allMatches, dbSlug);

      // 2. Р¤РѕСЂРјРёСЂСѓРµРј СЃС‚СЂРѕРєРё РґР»СЏ С‚Р°Р±Р»РёС†С‹ `matches`
      const sevenHoursAgoMs = Date.now() - 7 * 60 * 60 * 1000;
      const fourHoursAgoMs = Date.now() - 4 * 60 * 60 * 1000;

      const matchRows = allMatches.map((match) => {
        const opp1 = match.opponents?.[0]?.opponent || null;
        const opp2 = match.opponents?.[1]?.opponent || null;

        const team1Name = opp1?.name || 'TBD';
        const team2Name = opp2?.name || 'TBD';

        const team1Score = opp1
          ? match.results?.find((r) => r.team_id === opp1.id)?.score ?? 0
          : 0;
        const team2Score = opp2
          ? match.results?.find((r) => r.team_id === opp2.id)?.score ?? 0
          : 0;

        const roster1 = mapPlayersToRoster(opp1);
        const roster2 = mapPlayersToRoster(opp2);

        const isTeam1Ua = checkIsUkrainianTeam(opp1, roster1);
        const isTeam2Ua = checkIsUkrainianTeam(opp2, roster2);

        const bestStream = extractBestStream(match.streams_list);

        const scheduledIso =
          match.scheduled_at || match.begin_at || new Date().toISOString();
        const actualStartIso = match.begin_at || scheduledIso;
        const actualStartMs = new Date(actualStartIso).getTime();

        // РќРѕСЂРјР°Р»РёР·Р°С†РёСЏ СЃС‚Р°С‚СѓСЃРѕРІ РґРѕ Р·Р°РїРёСЃРё РІ Р‘Р”:
        let normalizedStatus = match.status;
        if (
          match.status === 'running' &&
          !Number.isNaN(actualStartMs) &&
          actualStartMs < sevenHoursAgoMs
        ) {
          normalizedStatus = 'finished';
        } else if (
          match.status === 'not_started' &&
          !Number.isNaN(actualStartMs) &&
          actualStartMs < fourHoursAgoMs
        ) {
          normalizedStatus = 'canceled';
        }

        return {
          pandascore_id: match.id,
          slug: buildMatchSlug(team1Name, team2Name, match.id),
          videogame: dbSlug,
          status: normalizedStatus,
          scheduled_at: scheduledIso,
          begin_at: match.begin_at || null,
          end_at: match.end_at || null,
          number_of_games: match.number_of_games || 1,
          league_name: match.league?.name || 'РўСѓСЂРЅС–СЂ',
          serie_name: match.serie?.full_name || match.serie?.name || null,
          tournament_name: match.tournament?.name || null,
          team1_id: opp1?.id || null,
          team1_name: team1Name,
          team1_acronym: opp1?.acronym || null,
          team1_logo: opp1?.image_url || null,
          team1_score: team1Score,
          team2_id: opp2?.id || null,
          team2_name: team2Name,
          team2_acronym: opp2?.acronym || null,
          team2_logo: opp2?.image_url || null,
          team2_score: team2Score,
          winner_id: match.winner_id || null,
          has_ukrainian_team: isTeam1Ua || isTeam2Ua,
          stream_url: bestStream.url,
          stream_language: bestStream.language,
          rosters: {
            team1: roster1,
            team2: roster2,
          },
          streams_list: match.streams_list || [],
          updated_at: new Date().toISOString(),
        };
      });

      if (matchRows.length > 0) {
        const { error: upsertError } = await supabase
          .from('matches')
          .upsert(matchRows, { onConflict: 'pandascore_id' });

        if (upsertError) {
          throw new Error(
            `Supabase upsert РѕС€РёР±РєР° (${dbSlug}): ${upsertError.message}`
          );
        }
      }

      // 3. РђРІС‚РѕРѕС‡РёСЃС‚РєР° "Р·Р°РІРёСЃС€РёС…" LIVE-РјР°С‚С‡РµР№ (РЅРµ РІ С‚РµРєСѓС‰РµРј running Рё СЃС‚Р°СЂС€Рµ 30 РјРёРЅ)
      const activeRunningIds = running.map((m) => m.id);
      const thirtyMinutesAgo = new Date(
        Date.now() - 30 * 60 * 1000
      ).toISOString();

      let cleanupQuery = supabase
        .from('matches')
        .update({ status: 'finished', updated_at: new Date().toISOString() })
        .eq('videogame', dbSlug)
        .eq('status', 'running')
        .lt('scheduled_at', thirtyMinutesAgo);

      if (activeRunningIds.length > 0) {
        cleanupQuery = cleanupQuery.not(
          'pandascore_id',
          'in',
          `(${activeRunningIds.join(',')})`
        );
      }

      await cleanupQuery;

      // 4. РЎС‚СЂР°С…РѕРІРѕС‡РЅР°СЏ РѕС‡РёСЃС‚РєР° "Р·РѕРјР±Рё"-РјР°С‚С‡РµР№ СЃС‚Р°СЂС€Рµ 7 С‡Р°СЃРѕРІ
      const sevenHoursAgoIso = new Date(
        Date.now() - 7 * 60 * 60 * 1000
      ).toISOString();

      await supabase
        .from('matches')
        .update({ status: 'finished', updated_at: new Date().toISOString() })
        .eq('videogame', dbSlug)
        .eq('status', 'running')
        .lt('scheduled_at', sevenHoursAgoIso);

      // 5. РћС‡РёСЃС‚РєР° Р·Р°РІРёСЃС€РёС… "Р±Р»РёР¶Р°Р№С€РёС…" РјР°С‚С‡РµР№ (РєРѕС‚РѕСЂС‹Рµ С‚Р°Рє Рё РЅРµ СЃС‚Р°СЂС‚РѕРІР°Р»Рё Р·Р° 4 С‡Р°СЃР°)
      const fourHoursAgoIso = new Date(
        Date.now() - 4 * 60 * 60 * 1000
      ).toISOString();

      await supabase
        .from('matches')
        .update({ status: 'canceled', updated_at: new Date().toISOString() })
        .eq('videogame', dbSlug)
        .eq('status', 'not_started')
        .lt('scheduled_at', fourHoursAgoIso);

      if (dbSlug === 'cs2') {
        stats.cs2Synced = matchRows.length;
      } else {
        stats.dota2Synced = matchRows.length;
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : `РќРµРёР·РІРµСЃС‚РЅР°СЏ РѕС€РёР±РєР° (${dbSlug})`;
      console.error(message);
      stats.errors.push(message);
    }
  }

  await syncFortniteTournaments();
  const fnRes = await syncFortniteTournaments();
  return { ...stats, fortniteSynced: fnRes.synced, fortniteError: fnRes.error || null };
}

