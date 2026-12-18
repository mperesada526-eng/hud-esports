import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface RosterPlayer {
  id: string;
  name: string;
  first_name?: string | null;
  last_name?: string | null;
  nationality?: string | null;
  role?: string | null;
}

const UA_HEADERS = {
  'User-Agent': 'HUD-Esports-Portal/1.0 (https://hud.com.ua; hud.ua.admin@gmail.com)',
  Accept: 'application/json',
};

const PANDASCORE_API_KEY = process.env.PANDASCORE_API_KEY;

async function fetchRosterFromPandaScore(
  game: string,
  teamName: string
): Promise<RosterPlayer[]> {
  if (!PANDASCORE_API_KEY) return [];
  const trimmed = teamName.trim();
  if (!trimmed || trimmed === 'TBD') return [];

  try {
    const endpoint = game === 'dota2' ? 'dota2' : 'csgo';
    const url = `https://api.pandascore.co/${endpoint}/teams?search[name]=${encodeURIComponent(
      trimmed
    )}&per_page=5`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${PANDASCORE_API_KEY}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return [];

    const teams: Array<{
      name?: string;
      acronym?: string | null;
      players?: Array<{
        id: number;
        name?: string;
        first_name?: string | null;
        last_name?: string | null;
        nationality?: string | null;
        role?: string | null;
      }>;
    }> = await res.json();

    if (!Array.isArray(teams) || teams.length === 0) return [];

    const lowerTarget = trimmed.toLowerCase();
    const matched =
      teams.find(
        (t) =>
          (t.name || '').trim().toLowerCase() === lowerTarget ||
          (t.acronym || '').trim().toLowerCase() === lowerTarget
      ) || teams[0];

    const players = Array.isArray(matched?.players) ? matched.players : [];
    return players
      .filter((p) => Boolean(p?.name))
      .slice(0, 6)
      .map((p) => ({
        id: `ps-${p.id}`,
        name: p.name!.trim(),
        first_name: p.first_name || null,
        last_name: p.last_name || null,
        nationality: p.nationality ? p.nationality.toUpperCase() : null,
        role: p.role || null,
      }));
  } catch {
    return [];
  }
}

type OpenDotaTeam = { team_id: number; name?: string; tag?: string };

async function fetchDota2Roster(
  teamName: string,
  allDotaTeams: OpenDotaTeam[]
): Promise<RosterPlayer[]> {
  try {
    if (allDotaTeams.length === 0) return [];
    const target = teamName.trim().toLowerCase();

    const matchedTeam = allDotaTeams.find(
      (t) =>
        (t.name || '').trim().toLowerCase() === target ||
        (t.tag || '').trim().toLowerCase() === target
    );

    if (!matchedTeam?.team_id) return [];

    const playersRes = await fetch(
      `https://api.opendota.com/api/teams/${matchedTeam.team_id}/players`,
      {
        headers: UA_HEADERS,
        cache: 'no-store',
        signal: AbortSignal.timeout(3500),
      }
    );
    if (!playersRes.ok) return [];

    const players: Array<{
      account_id: number;
      name?: string;
      is_current_team_member?: boolean;
    }> = await playersRes.json();

    const active = players
      .filter((p) => p.is_current_team_member && p.name)
      .slice(0, 6);

    return active.map((p) => ({
      id: `od-${p.account_id}`,
      name: p.name!.trim(),
      first_name: null,
      last_name: null,
      nationality: null,
      role: null,
    }));
  } catch {
    return [];
  }
}

async function fetchCs2RosterFromLiquipedia(
  teamName: string
): Promise<RosterPlayer[]> {
  try {
    const parsePage = async (wikiTitle: string): Promise<RosterPlayer[]> => {
      const url = `https://liquipedia.net/counterstrike/api.php?action=parse&redirects=1&page=${encodeURIComponent(
        wikiTitle
      )}&prop=text&format=json`;

      const res = await fetch(url, {
        headers: UA_HEADERS,
        cache: 'no-store',
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) return [];

      const data = await res.json();
      const html: string = data?.parse?.text?.['*'] || '';
      if (!html) return [];

      const activeIdx = html.search(/<h[23][^>]*id="(?:Active|Active_Squad|Active_Roster)"/i);
      if (activeIdx === -1) return [];

      const searchHtml = html.slice(activeIdx, activeIdx + 25000);
      const tableMatch = searchHtml.match(/<table[\s\S]*?<\/table>/i);
      if (!tableMatch) return [];

      const tableHtml = tableMatch[0];
      const players: RosterPlayer[] = [];
      const seen = new Set<string>();

      const rowRegex =
        /<tr[^>]*class="[^"]*table2[^"]*row--body[^"]*"[^>]*>([\s\S]*?)<\/tr>/gi;
      let rowMatch: RegExpExecArray | null;

      while ((rowMatch = rowRegex.exec(tableHtml)) !== null && players.length < 6) {
        const rowHtml = rowMatch[1];
        const idMatch = rowHtml.match(
          /class="inline-player"[\s\S]*?<a[^>]*>([^<]+)<\/a>/i
        );
        const nick = idMatch?.[1]?.trim();
        if (!nick || seen.has(nick.toLowerCase())) continue;
        seen.add(nick.toLowerCase());

        const flagMatch = rowHtml.match(
          /class="flag"[^>]*>[\s\S]*?(?:alt|title)="([^"]+)"/i
        );
        const country = flagMatch?.[1]?.trim() || null;

        const tds = rowHtml.match(/<td[^>]*>([\s\S]*?)<\/td>/gi) || [];
        const fullNameRaw = tds[1]
          ? tds[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
          : '';
        const nameParts = fullNameRaw ? fullNameRaw.split(' ') : [];

        players.push({
          id: `lp-${nick.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          name: nick,
          first_name: nameParts[0] || null,
          last_name: nameParts.slice(1).join(' ') || null,
          nationality:
            country === 'Ukraine'
              ? 'UA'
              : country
              ? country.slice(0, 2).toUpperCase()
              : null,
          role: null,
        });
      }

      if (players.length === 0) {
        const anyPlayerRegex =
          /class="inline-player"[\s\S]*?<a[^>]*>([^<]+)<\/a>/gi;
        let m: RegExpExecArray | null;
        while ((m = anyPlayerRegex.exec(tableHtml)) !== null && players.length < 6) {
          const nick = m[1]?.trim();
          if (!nick || seen.has(nick.toLowerCase())) continue;
          seen.add(nick.toLowerCase());
          players.push({
            id: `lp-${nick.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            name: nick,
            first_name: null,
            last_name: null,
            nationality: null,
            role: null,
          });
        }
      }

      return players;
    };

    const aliases: Record<string, string> = {
      navi: 'Natus_Vincere',
      'natus vincere': 'Natus_Vincere',
      'navi junior': 'NAVI_Junior',
      'natus vincere junior': 'NAVI_Junior',
      faze: 'FaZe_Clan',
      'faze clan': 'FaZe_Clan',
      g2: 'G2_Esports',
      'g2 esports': 'G2_Esports',
      vitality: 'Team_Vitality',
      spirit: 'Team_Spirit',
      mouz: 'MOUZ',
      liquid: 'Team_Liquid',
      astralis: 'Astralis',
      eternal: 'Eternal_Fire',
      'eternal fire': 'Eternal_Fire',
      'the mongolz': 'The_MongolZ',
      mongolz: 'The_MongolZ',
      heroic: 'HEROIC',
      complexity: 'Complexity_Gaming',
      ence: 'ENCE',
      nip: 'Ninjas_in_Pyjamas',
      vp: 'Virtus.pro',
      virtuspro: 'Virtus.pro',
      'passion ua': 'Passion_UA',
      b8: 'B8',
      monte: 'Monte',
    };

    const directTitle =
      aliases[teamName.trim().toLowerCase()] ||
      teamName.trim().replace(/\s+/g, '_');
    const direct = await parsePage(directTitle);
    if (direct.length > 0) return direct;

    const searchUrl = `https://liquipedia.net/counterstrike/api.php?action=opensearch&search=${encodeURIComponent(
      teamName.trim()
    )}&limit=1&format=json`;
    const searchRes = await fetch(searchUrl, {
      headers: UA_HEADERS,
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const suggestedTitle: string | undefined = searchData?.[1]?.[0];
      if (suggestedTitle && suggestedTitle.replace(/\s+/g, '_') !== directTitle) {
        const suggested = await parsePage(suggestedTitle.replace(/\s+/g, '_'));
        if (suggested.length > 0) return suggested;
      }
    }

    const lowerName = teamName.trim().toLowerCase();
    const FALLBACK_ROSTERS: Record<string, RosterPlayer[]> = {
      navi: [
        { id: 'navi-aleksib', name: 'Aleksib', first_name: 'Aleksi', last_name: 'Virolainen', nationality: 'FI', role: 'IGL' },
        { id: 'navi-im', name: 'iM', first_name: 'Mihai', last_name: 'Ivan', nationality: 'RO', role: 'Rifler' },
        { id: 'navi-b1t', name: 'b1t', first_name: 'Valerij', last_name: 'Vakhovsjkyj', nationality: 'UA', role: 'Rifler' },
        { id: 'navi-jl', name: 'jL', first_name: 'Justinas', last_name: 'Lekavicius', nationality: 'LT', role: 'Rifler' },
        { id: 'navi-w0nderful', name: 'w0nderful', first_name: 'Ihor', last_name: 'Zhdanov', nationality: 'UA', role: 'AWPer' },
      ],
      'natus vincere': [
        { id: 'navi-aleksib', name: 'Aleksib', first_name: 'Aleksi', last_name: 'Virolainen', nationality: 'FI', role: 'IGL' },
        { id: 'navi-im', name: 'iM', first_name: 'Mihai', last_name: 'Ivan', nationality: 'RO', role: 'Rifler' },
        { id: 'navi-b1t', name: 'b1t', first_name: 'Valerij', last_name: 'Vakhovsjkyj', nationality: 'UA', role: 'Rifler' },
        { id: 'navi-jl', name: 'jL', first_name: 'Justinas', last_name: 'Lekavicius', nationality: 'LT', role: 'Rifler' },
        { id: 'navi-w0nderful', name: 'w0nderful', first_name: 'Ihor', last_name: 'Zhdanov', nationality: 'UA', role: 'AWPer' },
      ],
      'team spirit': [
        { id: 'sp-chopper', name: 'chopper', first_name: 'Leonid', last_name: 'Vishnyakov', nationality: 'RU', role: 'IGL' },
        { id: 'sp-magixx', name: 'magixx', first_name: 'Boris', last_name: 'Vorobiev', nationality: 'RU', role: 'Rifler' },
        { id: 'sp-zont1x', name: 'zont1x', first_name: 'Myroslav', last_name: 'Plakhotia', nationality: 'UA', role: 'Rifler' },
        { id: 'sp-donk', name: 'donk', first_name: 'Danil', last_name: 'Kryshkovets', nationality: 'RU', role: 'Rifler' },
        { id: 'sp-sh1ro', name: 'sh1ro', first_name: 'Dmitriy', last_name: 'Sokolov', nationality: 'RU', role: 'AWPer' },
      ],
      vitality: [
        { id: 'vit-apex', name: 'apEX', first_name: 'Dan', last_name: 'Madesclaire', nationality: 'FR', role: 'IGL' },
        { id: 'vit-zywoo', name: 'ZywOo', first_name: 'Mathieu', last_name: 'Herbaut', nationality: 'FR', role: 'AWPer' },
        { id: 'vit-flamez', name: 'flameZ', first_name: 'Shahar', last_name: 'Shushan', nationality: 'IL', role: 'Rifler' },
        { id: 'vit-mezii', name: 'mezii', first_name: 'William', last_name: 'Merriman', nationality: 'GB', role: 'Rifler' },
        { id: 'vit-ropz', name: 'ropz', first_name: 'Robin', last_name: 'Kool', nationality: 'EE', role: 'Rifler' },
      ],
      'g2 esports': [
        { id: 'g2-hunter', name: 'huNter-', first_name: 'Nemanja', last_name: 'Kovac', nationality: 'BA', role: 'Rifler' },
        { id: 'g2-malbsmd', name: 'malbsMd', first_name: 'Mario', last_name: 'Samayoa', nationality: 'GT', role: 'Rifler' },
        { id: 'g2-heavygod', name: 'HeavyGod', first_name: 'Nikita', last_name: 'Martynenko', nationality: 'IL', role: 'Rifler' },
        { id: 'g2-snax', name: 'Snax', first_name: 'Janusz', last_name: 'Pogorzelski', nationality: 'PL', role: 'IGL' },
      ],
      'faze clan': [
        { id: 'faze-karrigan', name: 'karrigan', first_name: 'Finn', last_name: 'Andersen', nationality: 'DK', role: 'IGL' },
        { id: 'faze-rain', name: 'rain', first_name: 'Havard', last_name: 'Nygaard', nationality: 'NO', role: 'Rifler' },
        { id: 'faze-frozen', name: 'frozen', first_name: 'David', last_name: 'Cernansky', nationality: 'SK', role: 'Rifler' },
        { id: 'faze-broky', name: 'broky', first_name: 'Helvijs', last_name: 'Saukants', nationality: 'LV', role: 'AWPer' },
      ],
      mouz: [
        { id: 'mouz-brollan', name: 'Brollan', first_name: 'Ludvig', last_name: 'Brolin', nationality: 'SE', role: 'IGL' },
        { id: 'mouz-jimpphat', name: 'Jimpphat', first_name: 'Jimi', last_name: 'Salo', nationality: 'FI', role: 'Rifler' },
        { id: 'mouz-torzsi', name: 'torzsi', first_name: 'Adam', last_name: 'Torzsas', nationality: 'HU', role: 'AWPer' },
        { id: 'mouz-xertion', name: 'xertioN', first_name: 'Dorian', last_name: 'Berman', nationality: 'IL', role: 'Rifler' },
        { id: 'mouz-spinx', name: 'Spinx', first_name: 'Lotan', last_name: 'Giladi', nationality: 'IL', role: 'Rifler' },
      ],
      b8: [
        { id: 'b8-npl', name: 'npl', first_name: 'Andrii', last_name: 'Kukharskyi', nationality: 'UA', role: 'IGL' },
        { id: 'b8-headtr1ck', name: 'headtr1ck', first_name: 'Daniil', last_name: 'Valitov', nationality: 'UA', role: 'AWPer' },
        { id: 'b8-alex666', name: 'alex666', first_name: 'Oleksii', last_name: 'Yarmoshchuk', nationality: 'UA', role: 'Rifler' },
        { id: 'b8-esenthial', name: 'esenthial', first_name: 'Dmytro', last_name: 'Tsvir', nationality: 'UA', role: 'Rifler' },
      ],
      'passion ua': [
        { id: 'pua-fear', name: 'fear', first_name: 'Rodion', last_name: 'Smyk', nationality: 'UA', role: 'IGL' },
        { id: 'pua-jambo', name: 'jambo', first_name: 'Dmytro', last_name: 'Semera', nationality: 'UA', role: 'AWPer' },
        { id: 'pua-jackasmo', name: 'jackasmo', first_name: 'Nikita', last_name: 'Skyba', nationality: 'UA', role: 'Rifler' },
        { id: 'pua-zeRRoFIX', name: 'zeRRoFIX', first_name: 'Eduard', last_name: 'Petrovskyi', nationality: 'UA', role: 'Rifler' },
      ],
    };

    for (const [key, roster] of Object.entries(FALLBACK_ROSTERS)) {
      if (lowerName === key || lowerName.includes(key)) {
        return roster;
      }
    }

    return [];
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: 'CRON_SECRET не налаштовано на сервері' },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get('authorization');
  const querySecret = request.nextUrl.searchParams.get('secret');

  if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
    return NextResponse.json(
      { error: 'Доступ заборонено: невірний токен авторизації' },
      { status: 401 }
    );
  }

  try {
    const startTime = Date.now();
    const supabase = createSupabaseAdminClient();

    const { data: rawMatches, error } = await supabase
      .from('matches')
      .select(
        'id, slug, videogame, league_name, has_ukrainian_team, team1_name, team2_name, rosters'
      )
      .in('videogame', ['cs2', 'dota2'])
      .in('status', ['running', 'not_started'])
      .order('scheduled_at', { ascending: true })
      .limit(60);

    if (error) {
      throw new Error(error.message);
    }

    const matches = (rawMatches || [])
      .filter((m) => {
        const r = (m.rosters || {}) as {
          team1?: RosterPlayer[];
          team2?: RosterPlayer[];
        };
        const hasT1 = Array.isArray(r.team1) && r.team1.length >= 3;
        const hasT2 = Array.isArray(r.team2) && r.team2.length >= 3;
        return !hasT1 || !hasT2;
      })
      .sort((a: any, b: any) => {
        const score = (m: any) => {
          let s = 0;
          if (m.has_ukrainian_team) s += 100;
          const league = String(m.league_name || '').toLowerCase();
          if (/major|iem|blast|esl|pgl|dreamleague|international|riyadh|masters|epl|playoff|final/.test(league)) {
            s += 50;
          }
          if (m.team1_name === 'TBD' || m.team2_name === 'TBD') s -= 30;
          return s;
        };
        return score(b) - score(a);
      })
      .slice(0, 10);

    let updatedCount = 0;
    const errors: string[] = [];
    const details: Array<{ match: string; game: string; t1: number; t2: number }> = [];

    let allDotaTeams: OpenDotaTeam[] = [];
    const hasDotaMatches = matches.some((m) => m.videogame === 'dota2');
    if (hasDotaMatches) {
      try {
        const teamsRes = await fetch('https://api.opendota.com/api/teams', {
          headers: UA_HEADERS,
          cache: 'no-store',
          signal: AbortSignal.timeout(4000),
        });
        if (teamsRes.ok) {
          allDotaTeams = await teamsRes.json();
        }
      } catch {
        // ignore OpenDota list timeout
      }
    }

    const rosterCache = new Map<string, RosterPlayer[]>();

    const getRoster = async (game: string, name: string) => {
      if (!name || name === 'TBD') return [];
      const key = `${game}:${name.toLowerCase()}`;
      if (rosterCache.has(key)) return rosterCache.get(key)!;

      let list =
        game === 'dota2'
          ? await fetchDota2Roster(name, allDotaTeams)
          : await fetchCs2RosterFromLiquipedia(name);

      if (list.length === 0) {
        list = await fetchRosterFromPandaScore(game, name);
      }

      rosterCache.set(key, list);
      return list;
    };

    for (const m of matches || []) {
      const existingRosters = (m.rosters || {}) as {
        team1?: RosterPlayer[];
        team2?: RosterPlayer[];
      };

      const hasT1 = Array.isArray(existingRosters.team1) && existingRosters.team1.length >= 3;
      const hasT2 = Array.isArray(existingRosters.team2) && existingRosters.team2.length >= 3;

      if (hasT1 && hasT2) continue;

      try {
        const team1 = hasT1
          ? existingRosters.team1!
          : await getRoster(m.videogame, m.team1_name);
        const team2 = hasT2
          ? existingRosters.team2!
          : await getRoster(m.videogame, m.team2_name);

        if (team1.length > 0 || team2.length > 0) {
          const { error: updErr } = await supabase
            .from('matches')
            .update({
              rosters: { team1, team2 },
              updated_at: new Date().toISOString(),
            })
            .eq('id', m.id);

          if (!updErr) {
            updatedCount++;
            revalidatePath(`/match/${m.slug}`);
          } else {
            errors.push(`Update ${m.id}: ${updErr.message}`);
          }
        }

        details.push({
          match: `${m.team1_name} vs ${m.team2_name}`,
          game: m.videogame,
          t1: team1.length,
          t2: team2.length,
        });
      } catch (err) {
        errors.push(
          `Match ${m.id}: ${err instanceof Error ? err.message : 'unknown'}`
        );
      }
    }

    return NextResponse.json({
      success: true,
      duration_ms: Date.now() - startTime,
      checked: matches.length,
      updated: updatedCount,
      details,
      errors,
    });
  } catch (error) {
    console.error('Критична помилка sync-rosters:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Помилка синхронізації складів',
      },
      { status: 500 }
    );
  }
}