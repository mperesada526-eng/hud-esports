import https from 'node:https';
import zlib from 'node:zlib';
import { GoogleGenAI, Type } from '@google/genai';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { slugify } from '@/lib/utils/slug';

interface FortniteApiNewsItem {
  id: string;
  title: string;
  tabTitle?: string;
  body: string;
  image?: string;
  tileImage?: string;
}

interface GeneratedFortniteArticle {
  title: string;
  excerpt: string;
  content: string;
  is_ukrainian: boolean;
}

const UKRAINIAN_FORTNITE_KEYWORDS = [
  'vanyak3kk',
  'malibuca',
  'navi',
  'natus vincere',
  'ukraine',
  'україн',
  'kyiv',
  'київ',
  'fncs',
];

function fetchLiquipediaGzipJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': 'HUD-Esports-Portal/1.0 (https://hud.com.ua; admin@hud.com.ua)',
          'Accept-Encoding': 'gzip',
          Accept: 'application/json',
        },
      },
      (res) => {
        const statusCode = res.statusCode || 0;
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const rawBuffer = Buffer.concat(chunks);
          if (statusCode < 200 || statusCode >= 300) {
            return reject(
              new Error(
                `Liquipedia HTTP ${statusCode}: ${rawBuffer.toString('utf8').slice(0, 120)}`
              )
            );
          }
          try {
            const encoding = (res.headers['content-encoding'] || '').toLowerCase();
            const text =
              encoding === 'gzip'
                ? zlib.gunzipSync(rawBuffer).toString('utf8')
                : rawBuffer.toString('utf8');
            resolve(JSON.parse(text));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
  });
}

async function fetchRealLiquipediaTournaments(): Promise<
  Array<{
    title: string;
    startDateIso: string;
    endDateIso: string;
    status: 'not_started' | 'running' | 'finished';
  }>
> {
  const pages = ['Portal:Tournaments', 'S-Tier_Tournaments', 'A-Tier_Tournaments'];
  const results: Array<{
    title: string;
    startDateIso: string;
    endDateIso: string;
    status: 'not_started' | 'running' | 'finished';
  }> = [];
  const seenTitles = new Set<string>();
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  let lastError = '';

  for (const page of pages) {
    if (results.length >= 15) break;

    const parseUrl = `https://liquipedia.net/fortnite/api.php?action=parse&page=${encodeURIComponent(page)}&prop=text&format=json`;
    let json: { parse?: { text?: { '*'?: string } } };

    try {
      json = (await fetchLiquipediaGzipJson(parseUrl)) as {
        parse?: { text?: { '*'?: string } };
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      continue;
    }

    const html = json.parse?.text?.['*'] || '';
    if (!html) continue;

    const chunks = html.split(/<(?:div\s+class="[^"]*gridRow[^"]*"|tr\b)/i).slice(1);

    for (const chunk of chunks) {
      const rowHtml = chunk.slice(0, 3500);
      const linkMatches = Array.from(
        rowHtml.matchAll(/<a[^>]+href="\/fortnite\/([^"]+)"[^>]*title="([^"]+)"/gi)
      );

      let chosenTitle = '';
      for (const lm of linkMatches) {
        const hrefPath = decodeURIComponent(lm[1] || '');
        const rawTitle = (lm[2] || '').trim();
        if (
          rawTitle &&
          !hrefPath.includes(':') &&
          !hrefPath.startsWith('Portal') &&
          !hrefPath.startsWith('Main_Page') &&
          !/^(S-Tier|A-Tier|B-Tier|C-Tier|Europe|North America|Asia|Brazil|Middle East|Oceania)/i.test(
            rawTitle
          )
        ) {
          chosenTitle = rawTitle;
          break;
        }
      }

      if (!chosenTitle) continue;

      const plainText = rowHtml
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const dateMatch = plainText.match(
        /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:\s*[-–]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{1,2})?,?\s*\d{4}|\d{4}-\d{2}-\d{2})/i
      );
      if (!dateMatch) continue;

      const rawDateStr = dateMatch[1];
      const normalizedDate = rawDateStr.replace(
        /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2})\s*[-–]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{1,2}/i,
        '$1'
      );

      const parsed = new Date(
        normalizedDate.includes('202')
          ? `${normalizedDate} 18:00:00 UTC`
          : `${normalizedDate}, ${currentYear} 18:00:00 UTC`
      );
      if (Number.isNaN(parsed.getTime())) continue;
      if (parsed.getTime() < now.getTime() - 21 * 24 * 60 * 60 * 1000) continue;

      const cleanName = chosenTitle.replace(/\//g, ' — ');
      if (seenTitles.has(cleanName)) continue;
      seenTitles.add(cleanName);

      const endDate = new Date(parsed.getTime() + 4 * 60 * 60 * 1000);
      const status: 'not_started' | 'running' | 'finished' =
        now.getTime() > endDate.getTime()
          ? 'finished'
          : now.getTime() >= parsed.getTime()
          ? 'running'
          : 'not_started';

      results.push({
        title: cleanName,
        startDateIso: parsed.toISOString(),
        endDateIso: endDate.toISOString(),
        status,
      });

      if (results.length >= 15) break;
    }
  }

  if (results.length === 0 && lastError) {
    throw new Error(lastError);
  }

  return results;
}

export async function syncFortniteTournaments(): Promise<{
  synced: number;
  error?: string;
}> {
  try {
    const supabase = createSupabaseAdminClient();
    const realTournaments = await fetchRealLiquipediaTournaments();

    if (realTournaments.length === 0) {
      return {
        synced: 0,
        error: 'Liquipedia не повернула активних турнірів з підтвердженою датою',
      };
    }

    const matchRows = realTournaments.map((item) => {
      const cleanName = item.title;

      let hash = 0;
      for (let i = 0; i < cleanName.length; i++) {
        hash = (hash * 31 + cleanName.charCodeAt(i)) | 0;
      }
      const syntheticId = 900000000 + (Math.abs(hash) % 99000000);
      const isFncs = /fncs|champion series/i.test(cleanName);

      return {
        pandascore_id: syntheticId,
        slug: `${slugify(cleanName)}-${syntheticId}`,
        videogame: 'fortnite',
        status: item.status,
        scheduled_at: item.startDateIso,
        begin_at: item.status !== 'not_started' ? item.startDateIso : null,
        end_at: item.status === 'finished' ? item.endDateIso : null,
        number_of_games: 1,
        league_name: isFncs ? 'FNCS Championship' : 'Fortnite Competitive',
        serie_name: 'Battle Royale • Official Tournament',
        tournament_name: cleanName,
        team1_id: null,
        team1_name: cleanName,
        team1_acronym: 'FNCS',
        team1_logo:
          'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png',
        team1_score: 0,
        team2_id: null,
        team2_name: isFncs ? 'FNCS Lobby' : 'Competitive Lobby',
        team2_acronym: 'BR',
        team2_logo: null,
        team2_score: 0,
        winner_id: null,
        has_ukrainian_team: isFncs,
        stream_url: 'https://player.twitch.tv/?channel=fortnite&parent=hud.com.ua',
        stream_language: 'en',
        rosters: {
          team1: [],
          team2: [],
        },
        streams_list: [],
        updated_at: new Date().toISOString(),
      };
    });

    const { error } = await supabase
      .from('matches')
      .upsert(matchRows, { onConflict: 'pandascore_id' });
    if (error) {
      return { synced: 0, error: `Supabase Fortnite upsert: ${error.message}` };
    }

    return { synced: matchRows.length };
  } catch (err) {
    return {
      synced: 0,
      error: err instanceof Error ? err.message : 'Помилка Fortnite',
    };
  }
}

export async function generateFortniteNewsArticle(): Promise<{
  generated: number;
  error?: string;
}> {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return { generated: 0, error: 'GEMINI_API_KEY не налаштовано' };
    }

    const supabase = createSupabaseAdminClient();
    const ai = new GoogleGenAI({ apiKey });

    const newsRes = await fetch('https://fortnite-api.com/v2/news/br', {
      cache: 'no-store',
    });

    if (!newsRes.ok) {
      return { generated: 0, error: `Fortnite-API HTTP ${newsRes.status}` };
    }

    const newsJson = (await newsRes.json()) as {
      data?: { motds?: FortniteApiNewsItem[] };
    };

    const motds = newsJson.data?.motds || [];
    if (motds.length === 0) {
      return { generated: 0 };
    }

    let targetItem: FortniteApiNewsItem | null = null;
    let targetSlug = '';

    for (const item of motds) { const textLower = [item.title, item.tabTitle, item.body].filter(Boolean).join(" ").toLowerCase(); if (/(outfit|skin|bundle|double xp|xp|item shop|drake|marvel|doom|lego|festival|music|rocket racing|winterfest|cabin)/i.test(textLower)) continue; if (!/(fncs|cup|tournament|championship|competitive|ranked|patch|update|balance|reload|series|qualifier|finals)/i.test(textLower)) continue;
      const candidateSlug = `fortnite-${slugify(item.title)}-${item.id.slice(0, 8)}`;
      const { data: existing } = await supabase
        .from('articles')
        .select('id')
        .eq('slug', candidateSlug)
        .maybeSingle();

      if (!existing) {
        targetItem = item;
        targetSlug = candidateSlug;
        break;
      }
    }

    if (!targetItem) {
      return { generated: 0 };
    }

    const prompt = `Ти — головний редактор українського кіберспортивного порталу HUD.UA.
Напиши захопливу, інформативну SEO-статтю українською мовою про свіже оновлення, івент або турнір у Fortnite.

Вхідні дані з офіційного каналу новин Fortnite:
- Заголовок події: ${targetItem.title}
- Категорія: ${targetItem.tabTitle || 'Battle Royale / Оновлення'}
- Опис: ${targetItem.body}

Вимоги до статті:
1. Мова: жива, грамотна українська мова для геймерів та фанатів Fortnite і FNCS.
2. Заголовок (title): до 80 символів, привабливий для Google і гравців (обов'язково згадай Fortnite).
3. Короткий анонс (excerpt): 1-2 речення (130-180 символів).
4. Основний текст (content): 3-4 структуровані абзаци з підзаголовками формату "## Назва розділу". Розкажи про деталі оновлення/івенту, вплив на мету Battle Royale та змагальний режим FNCS, а також нагадай, що стежити за розкладом турнірів Fortnite можна на порталі HUD.UA.`;

    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3.5-flash-lite',
    ];

    let rawText: string | undefined;
    let lastErr: unknown = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            temperature: 0.7,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                excerpt: { type: Type.STRING },
                content: { type: Type.STRING },
                is_ukrainian: { type: Type.BOOLEAN },
              },
              required: ['title', 'excerpt', 'content', 'is_ukrainian'],
            },
          },
        });

        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (err) {
        lastErr = err;
      }
    }

    if (!rawText) {
      return {
        generated: 0,
        error: lastErr instanceof Error ? lastErr.message : 'Gemini не відповів для Fortnite',
      };
    }

    const parsed = JSON.parse(rawText) as GeneratedFortniteArticle;
    const combinedLower = `${targetItem.title} ${targetItem.body}`.toLowerCase();
    const isUaRelated =
      
      UKRAINIAN_FORTNITE_KEYWORDS.some((kw) => combinedLower.includes(kw));

    let { error: insertError } = await supabase.from('articles').insert({
      match_id: null,
      slug: targetSlug,
      title: parsed.title,
      excerpt: parsed.excerpt,
      content: parsed.content,
      videogame: 'fortnite',
      league_name: targetItem.tabTitle || 'Fortnite Battle Royale',
      team1_name: 'Fortnite',
      team1_logo:
        targetItem.tileImage ||
        targetItem.image ||
        'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png',
      team2_name: 'FNCS / Patch',
      team2_logo: null,
      is_ukrainian: isUaRelated,
      published_at: new Date().toISOString(),
    });

    if (insertError && insertError.message.includes('articles_videogame_check')) {
      const fb = await supabase.from('articles').insert({
        match_id: null,
        slug: targetSlug,
        title: parsed.title,
        excerpt: parsed.excerpt,
        content: parsed.content,
        videogame: 'fortnite',
        league_name: 'Fortnite • ' + (targetItem.tabTitle || 'Battle Royale'),
        team1_name: 'Fortnite',
        team1_logo: targetItem.tileImage || targetItem.image || 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png',
        team2_name: 'FNCS / Patch',
        team2_logo: null,
        is_ukrainian: isUaRelated,
        published_at: new Date().toISOString()
      });
      insertError = fb.error;
    }
    if (insertError) {
      return { generated: 0, error: `DB insert Fortnite article: ${insertError.message}` };
    }

    return { generated: 1 };
  } catch (err) {
    return {
      generated: 0,
      error: err instanceof Error ? err.message : 'Помилка генерації новини Fortnite',
    };
  }
}