import { GoogleGenAI, Type } from '@google/genai';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { slugify } from '@/lib/utils/slug';

interface LiquipediaTournament {
  name?: string;
  pagename?: string;
  sdate?: string; edate?: string;
  prizepool?: string;
}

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
  'vanyak3kk', 'vanya', 'navi', 'natus vincere', 'ukraine', 'україн', 'kyiv', 'київ', 'fncs',
];

export async function syncFortniteTournaments(): Promise<{ synced: number; error?: string }> {
  try {
    const supabase = createSupabaseAdminClient();
    const url = `https://liquipedia.net/fortnite/api.php?action=cargoquery&format=json&tables=Tournaments&fields=name,pagename,sdate,edate,prizepool&order_by=sdate DESC&limit=25`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'HUD-Esports-Portal/1.0 (https://hud.com.ua; contact@hud.com.ua)',
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return { synced: 0, error: `Liquipedia Fortnite HTTP ${response.status}` };
    }

    const json = (await response.json()) as { cargoquery?: Array<{ title: LiquipediaTournament }> };
    const items = (json.cargoquery || []).map((row) => row.title);
    if (items.length === 0) return { synced: 0, error: 'Liquipedia повернула 0 турнірів' };

    const nowMs = Date.now();
    const matchRows = items
      .filter((t) => t.name)
      .map((t, index) => {
        const startIso = new Date(`${(t.sdate && /^\d{4}-\d{2}-\d{2}/.test(t.sdate) ? t.sdate.slice(0, 10) : new Date().toISOString().slice(0, 10))}T17:00:00Z`).toISOString();
        const endIso = (t.edate && /^\d{4}-\d{2}-\d{2}/.test(t.edate) ? t.edate.slice(0, 10) : new Date().toISOString().slice(0, 10)) ? new Date(`${(t.edate && /^\d{4}-\d{2}-\d{2}/.test(t.edate) ? t.edate.slice(0, 10) : new Date().toISOString().slice(0, 10))}T22:00:00Z`).toISOString() : startIso;
        const startMs = new Date(startIso).getTime();
        const endMs = new Date(endIso).getTime();

        let status: 'not_started' | 'running' | 'finished' = 'not_started';
        if (nowMs >= startMs && nowMs <= endMs) status = 'running';
        else if (nowMs > endMs) status = 'finished';

        const rawKey = t.pagename || t.name || `fn-${index}`;
        let hash = 0;
        for (let i = 0; i < rawKey.length; i++) hash = (hash * 31 + rawKey.charCodeAt(i)) | 0;
        const syntheticId = 900000000 + (Math.abs(hash) % 99000000);
        const isFncs = (t.name || '').toLowerCase().includes('fncs');

        return {
          pandascore_id: syntheticId,
          slug: `${slugify(t.name || 'fortnite-tournament')}-${syntheticId}`,
          videogame: 'fortnite',
          status,
          scheduled_at: startIso,
          begin_at: status !== 'not_started' ? startIso : null,
          end_at: status === 'finished' ? endIso : null,
          number_of_games: 1,
          league_name: isFncs ? 'FNCS Championship' : 'Fortnite Competitive',
          serie_name: t.prizepool ? `Призовий фонд: ${t.prizepool}` : 'Battle Royale',
          tournament_name: t.name,
          team1_id: null,
          team1_name: t.name || 'Fortnite Tournament',
          team1_acronym: 'FNCS',
          team1_logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png',
          team1_score: 0,
          team2_id: null,
          team2_name: t.prizepool ? `Призові: ${t.prizepool}` : 'Solo / Duo Lobby',
          team2_acronym: 'EU',
          team2_logo: null,
          team2_score: 0,
          winner_id: null,
          has_ukrainian_team: isFncs,
          stream_url: 'https://player.twitch.tv/?channel=fortnite&parent=hud.com.ua',
          stream_language: 'en',
          rosters: { team1: [], team2: [] },
          streams_list: [],
          updated_at: new Date().toISOString(),
        };
      });

    if (matchRows.length > 0) {
      const { error } = await supabase.from('matches').upsert(matchRows, { onConflict: 'pandascore_id' });
      if (error) return { synced: 0, error: `Supabase Fortnite upsert: ${error.message}` };
    }
    return { synced: matchRows.length };
  } catch (err) {
    return { synced: 0, error: err instanceof Error ? err.message : 'Помилка Fortnite' };
  }
}

export async function generateFortniteNewsArticle(): Promise<{ generated: number; error?: string }> {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return { generated: 0, error: 'GEMINI_API_KEY не налаштовано' };

    const supabase = createSupabaseAdminClient();
    const ai = new GoogleGenAI({ apiKey });

    const newsRes = await fetch('https://fortnite-api.com/v2/news/br', { cache: 'no-store' });
    if (!newsRes.ok) return { generated: 0, error: `Fortnite-API HTTP ${newsRes.status}` };

    const newsJson = (await newsRes.json()) as { data?: { motds?: FortniteApiNewsItem[] } };
    const motds = newsJson.data?.motds || [];
    if (motds.length === 0) return { generated: 0 };

    let targetItem: FortniteApiNewsItem | null = null;
    let targetSlug = '';

    for (const item of motds) {
      const candidateSlug = `fortnite-${slugify(item.title)}-${item.id.slice(0, 8)}`;
      const { data: existing } = await supabase.from('articles').select('id').eq('slug', candidateSlug).maybeSingle();
      if (!existing) {
        targetItem = item;
        targetSlug = candidateSlug;
        break;
      }
    }

    if (!targetItem) return { generated: 0 };

    const prompt = `Ти — головний редактор українського кіберспортивного порталу HUD.UA.
Напиши захопливу SEO-статтю українською мовою про свіже оновлення, івент або турнір у Fortnite.
Заголовок події: ${targetItem.title}
Категорія: ${targetItem.tabTitle || 'Battle Royale'}
Опис: ${targetItem.body}
Вимоги: жива українська мова, заголовок до 80 символів зі словом Fortnite, анонс 130-180 символів, 3-4 абзаци з підзаголовками ## Назва розділу та згадкою порталу HUD.UA.`;

    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite'];
    let rawText: string | undefined;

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
        if (response.text) { rawText = response.text; break; }
      } catch {}
    }

    if (!rawText) return { generated: 0, error: 'Gemini не відповів для Fortnite' };

    const parsed = JSON.parse(rawText) as GeneratedFortniteArticle;
    const combinedLower = `${targetItem.title} ${targetItem.body}`.toLowerCase();
    const isUaRelated = parsed.is_ukrainian || UKRAINIAN_FORTNITE_KEYWORDS.some((kw) => combinedLower.includes(kw));

    const { error: insertError } = await supabase.from('articles').insert({
      match_id: null,
      slug: targetSlug,
      title: parsed.title,
      excerpt: parsed.excerpt,
      content: parsed.content,
      videogame: 'fortnite',
      league_name: targetItem.tabTitle || 'Fortnite Battle Royale',
      team1_name: 'Fortnite',
      team1_logo: targetItem.tileImage || targetItem.image || 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Fortnite_F_lettermark_logo.png',
      team2_name: 'FNCS / Patch',
      team2_logo: null,
      is_ukrainian: isUaRelated,
      published_at: new Date().toISOString(),
    });

    if (insertError) return { generated: 0, error: insertError.message };
    return { generated: 1 };
  } catch (err) {
    return { generated: 0, error: err instanceof Error ? err.message : 'Помилка новини Fortnite' };
  }
}

