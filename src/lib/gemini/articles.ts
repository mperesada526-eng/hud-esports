import { GoogleGenAI, Type } from '@google/genai';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { MatchRecord } from '@/types/database';
import { formatKyivDateTime } from '@/lib/utils/date';

interface GeneratedArticlePayload {
  title: string;
  excerpt: string;
  content: string;
}

/**
 * Р“РµРЅРµСЂРёСЂСѓРµС‚ РґРѕ `maxArticles` РЅРѕРІС‹С… SEO-СЃС‚Р°С‚РµР№ РЅР° СѓРєСЂР°РёРЅСЃРєРѕРј СЏР·С‹РєРµ РґР»СЏ РїСЂРµРґСЃС‚РѕСЏС‰РёС… РјР°С‚С‡РµР№
 */
export async function generateArticlesForUpcomingMatches(
  maxArticles: number = 2
): Promise<{ generated: number; errors: string[] }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      generated: 0,
      errors: ['GEMINI_API_KEY РЅРµ РЅР°Р»Р°С€С‚РѕРІР°РЅРѕ Сѓ Р·РјС–РЅРЅРёС… РѕС‚РѕС‡РµРЅРЅСЏ'],
    };
  }

  const supabase = createSupabaseAdminClient();
  const ai = new GoogleGenAI({ apiKey });

  const resultStats = {
    generated: 0,
    errors: [] as string[],
  };

  try {
    // 1. РџРѕР»СѓС‡Р°РµРј ID РјР°С‚С‡РµР№, РґР»СЏ РєРѕС‚РѕСЂС‹С… СЃС‚Р°С‚СЊРё СѓР¶Рµ СЃРіРµРЅРµСЂРёСЂРѕРІР°РЅС‹
    const { data: existingArticles } = await supabase
      .from('articles')
      .select('match_id')
      .not('match_id', 'is', null);

    const existingMatchIds = new Set(
      (existingArticles || []).map((a) => a.match_id)
    );

    // 2. РС‰РµРј РїСЂРµРґСЃС‚РѕСЏС‰РёРµ РјР°С‚С‡Рё СЃ РёР·РІРµСЃС‚РЅС‹РјРё РєРѕРјР°РЅРґР°РјРё (РЅРµ TBD), РѕС‚РґР°РІР°СЏ РїСЂРёРѕСЂРёС‚РµС‚ СѓРєСЂР°РёРЅСЃРєРёРј
    const { data: upcomingMatches, error: matchesError } = await supabase
      .from('matches')
      .select('*')
      .eq('status', 'not_started')
      .neq('team1_name', 'TBD')
      .neq('team2_name', 'TBD')
      .gte('scheduled_at', new Date().toISOString())
      .order('has_ukrainian_team', { ascending: false })
      .order('scheduled_at', { ascending: true })
      .limit(30);

    if (matchesError || !upcomingMatches) {
      return {
        generated: 0,
        errors: [
          matchesError?.message || 'РќРµ РІРґР°Р»РѕСЃСЏ РѕС‚СЂРёРјР°С‚Рё СЃРїРёСЃРѕРє РјР°С‚С‡С–РІ РґР»СЏ СЃС‚Р°С‚РµР№',
        ],
      };
    }

    // Р¤РёР»СЊС‚СЂСѓРµРј РјР°С‚С‡Рё, Сѓ РєРѕС‚РѕСЂС‹С… РµС‰Рµ РЅРµС‚ СЃС‚Р°С‚СЊРё
    const candidates = (upcomingMatches as MatchRecord[])
      .filter((m) => !existingMatchIds.has(m.id))
      .slice(0, maxArticles);

    for (const match of candidates) {
      try {
        const gameName =
          match.videogame === 'cs2' ? 'Counter-Strike 2 (CS2)' : 'Dota 2';
        const kyivTime = formatKyivDateTime(match.scheduled_at);

        const team1RosterStr =
          match.rosters?.team1?.map((p) => p.name).join(', ') ||
          'РѕСЃРЅРѕРІРЅРёР№ СЃРєР»Р°Рґ СѓС‚РѕС‡РЅСЋС”С‚СЊСЃСЏ';
        const team2RosterStr =
          match.rosters?.team2?.map((p) => p.name).join(', ') ||
          'РѕСЃРЅРѕРІРЅРёР№ СЃРєР»Р°Рґ СѓС‚РѕС‡РЅСЋС”С‚СЊСЃСЏ';

        const prompt = `РўРё вЂ” РїСЂРѕС„РµСЃС–Р№РЅРёР№ СѓРєСЂР°С—РЅСЃСЊРєРёР№ РєС–Р±РµСЂСЃРїРѕСЂС‚РёРІРЅРёР№ Р¶СѓСЂРЅР°Р»С–СЃС‚ С‚Р° SEO-СЂРµРґР°РєС‚РѕСЂ.
РќР°РїРёС€Рё С†С–РєР°РІСѓ, С–РЅС„РѕСЂРјР°С‚РёРІРЅСѓ С‚Р° РѕРїС‚РёРјС–Р·РѕРІР°РЅСѓ РїС–Рґ РїРѕС€СѓРєРѕРІРёР№ С‚СЂР°С„С–Рє Google СЃС‚Р°С‚С‚СЋ-Р°РЅРѕРЅСЃ (РїСЂРµРІ'СЋ) РјР°Р№Р±СѓС‚РЅСЊРѕРіРѕ РєС–Р±РµСЂСЃРїРѕСЂС‚РёРІРЅРѕРіРѕ РјР°С‚С‡Сѓ СѓРєСЂР°С—РЅСЃСЊРєРѕСЋ РјРѕРІРѕСЋ.

Р”Р°РЅС– РїСЂРѕ РјР°С‚С‡:
- Р”РёСЃС†РёРїР»С–РЅР°: ${gameName}
- РўСѓСЂРЅС–СЂ: ${match.league_name}${match.serie_name ? ` (${match.serie_name})` : ''}
- РљРѕРјР°РЅРґР° 1: ${match.team1_name} (РЎРєР»Р°Рґ: ${team1RosterStr})
- РљРѕРјР°РЅРґР° 2: ${match.team2_name} (РЎРєР»Р°Рґ: ${team2RosterStr})
- Р”Р°С‚Р° С‚Р° С‡Р°СЃ РїРѕС‡Р°С‚РєСѓ: ${kyivTime} Р·Р° РєРёС—РІСЃСЊРєРёРј С‡Р°СЃРѕРј
- Р¤РѕСЂРјР°С‚ СЃРµСЂС–С—: BO${match.number_of_games}
- РќР°СЏРІРЅС–СЃС‚СЊ СѓРєСЂР°С—РЅСЃСЊРєРѕС— РєРѕРјР°РЅРґРё Р°Р±Рѕ РіСЂР°РІС†С–РІ: ${match.has_ukrainian_team ? 'РўР°Рє' : 'РќС–'}

Р’РёРјРѕРіРё РґРѕ С‚РµРєСЃС‚Сѓ:
1. РџРёС€Рё Р¶РёРІРѕСЋ, РіСЂР°РјРѕС‚РЅРѕСЋ СѓРєСЂР°С—РЅСЃСЊРєРѕСЋ РјРѕРІРѕСЋ Р±РµР· СЂСѓСЃРёР·РјС–РІ С‚Р° РєР°РЅС†РµР»СЏСЂРёР·РјС–РІ.
2. Р—Р°РіРѕР»РѕРІРѕРє (title) РјР°С” Р±СѓС‚Рё РєР»С–РєР°Р±РµР»СЊРЅРёРј С‚Р° РјС–СЃС‚РёС‚Рё РЅР°Р·РІРё РѕР±РѕС… РєРѕРјР°РЅРґ, РЅР°Р·РІСѓ РіСЂРё С‚Р° РєР»СЋС‡РѕРІС– СЃР»РѕРІР° (РЅР°РїСЂ. "РђРЅРѕРЅСЃ РјР°С‚С‡Сѓ...", "РџСЂРѕС‚РёСЃС‚РѕСЏРЅРЅСЏ...", "Р”Рµ РґРёРІРёС‚РёСЃСЊ..."). Р”РѕРІР¶РёРЅР° РґРѕ 85 СЃРёРјРІРѕР»С–РІ.
3. РљРѕСЂРѕС‚РєРёР№ РѕРїРёСЃ (excerpt) вЂ” 2 СЂРµС‡РµРЅРЅСЏ (РґРѕ 180 СЃРёРјРІРѕР»С–РІ), С‰Рѕ СЂРѕР·РєСЂРёРІР°СЋС‚СЊ РіРѕР»РѕРІРЅСѓ С–РЅС‚СЂРёРіСѓ Р·СѓСЃС‚СЂС–С‡С–.
4. РћСЃРЅРѕРІРЅРёР№ С‚РµРєСЃС‚ (content) вЂ” 3вЂ“4 Р·РјС–СЃС‚РѕРІРЅС– Р°Р±Р·Р°С†Рё (РѕР±СЃСЏРіРѕРј 1500вЂ“2200 СЃРёРјРІРѕР»С–РІ). Р’РёРєРѕСЂРёСЃС‚РѕРІСѓР№ РїС–РґР·Р°РіРѕР»РѕРІРєРё С„РѕСЂРјР°С‚Сѓ "## Р—Р°РіРѕР»РѕРІРѕРє СЂРѕР·РґС–Р»Сѓ" (РЅР°РїСЂРёРєР»Р°Рґ: "## Р¤РѕСЂРјР° РєРѕРјР°РЅРґ С‚Р° С–РЅС‚СЂРёРіР° Р·СѓСЃС‚СЂС–С‡С–", "## РЎРєР»Р°РґРё РєРѕР»РµРєС‚РёРІС–РІ", "## Р”Рµ С‚Р° РєРѕР»Рё РґРёРІРёС‚РёСЃСЊ РѕРЅР»Р°Р№РЅ"). РќРµ РІРёРєРѕСЂРёСЃС‚РѕРІСѓР№ Р¶РёСЂРЅРѕРіРѕ РІРёРґС–Р»РµРЅРЅСЏ Р·С–СЂРѕС‡РєР°РјРё РІСЃРµСЂРµРґРёРЅС– Р°Р±Р·Р°С†С–РІ, РїРёС€Рё С‡РёСЃС‚РёРј С‚РµРєСЃС‚РѕРј Р· РїС–РґР·Р°РіРѕР»РѕРІРєР°РјРё ##.
5. РћР±РѕРІ'СЏР·РєРѕРІРѕ РІРєР°Р¶Рё С‚РѕС‡РЅРёР№ С‡Р°СЃ РїРѕС‡Р°С‚РєСѓ Р·Р° РљРёС”РІРѕРј (${kyivTime}) С‚Р° Р·РіР°РґР°Р№, С‰Рѕ СЃС‚РµР¶РёС‚Рё Р·Р° СЂР°С…СѓРЅРєРѕРј С– С‚СЂР°РЅСЃР»СЏС†С–С”СЋ РјРѕР¶РЅР° РЅР° РЅР°С€РѕРјСѓ РєС–Р±РµСЂСЃРїРѕСЂС‚РёРІРЅРѕРјСѓ РїРѕСЂС‚Р°Р»С– HUD.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            temperature: 0.7,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'SEO-Р·Р°РіРѕР»РѕРІРѕРє СЃС‚Р°С‚С‚С– СѓРєСЂР°С—РЅСЃСЊРєРѕСЋ РјРѕРІРѕСЋ',
                },
                excerpt: {
                  type: Type.STRING,
                  description: 'РљРѕСЂРѕС‚РєРёР№ Р»С–Рґ-Р°Р±Р·Р°С† (Р°РЅРѕРЅСЃ) РґРѕ 180 СЃРёРјРІРѕР»С–РІ',
                },
                content: {
                  type: Type.STRING,
                  description:
                    'РџРѕРІРЅРёР№ С‚РµРєСЃС‚ СЃС‚Р°С‚С‚С– Р· РїС–РґР·Р°РіРѕР»РѕРІРєР°РјРё С„РѕСЂРјР°С‚Сѓ ## РќР°Р·РІР° СЂРѕР·РґС–Р»Сѓ',
                },
              },
              required: ['title', 'excerpt', 'content'],
            },
          },
        });

        const rawText = response.text;
        if (!rawText) {
          throw new Error('РџРѕСЂРѕР¶РЅСЏ РІС–РґРїРѕРІС–РґСЊ РІС–Рґ Gemini API');
        }

        const parsed = JSON.parse(rawText) as GeneratedArticlePayload;
        const articleSlug = `anons-${match.slug}`;

        const { error: insertError } = await supabase.from('articles').insert({
          match_id: match.id,
          slug: articleSlug,
          title: parsed.title.trim(),
          excerpt: parsed.excerpt.trim(),
          content: parsed.content.trim(),
          videogame: match.videogame,
          league_name: match.league_name,
          team1_name: match.team1_name,
          team1_logo: match.team1_logo,
          team2_name: match.team2_name,
          team2_logo: match.team2_logo,
          is_ukrainian: match.has_ukrainian_team,
          published_at: new Date().toISOString(),
        });

        if (insertError) {
          resultStats.errors.push(
            `РџРѕРјРёР»РєР° Р·Р±РµСЂРµР¶РµРЅРЅСЏ СЃС‚Р°С‚С‚С– (${match.slug}): ${insertError.message}`
          );
        } else {
          resultStats.generated += 1;
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'РќРµРІС–РґРѕРјР° РїРѕРјРёР»РєР° РіРµРЅРµСЂР°С†С–С—';
        resultStats.errors.push(`Gemini РїРѕРјРёР»РєР° РґР»СЏ ${match.slug}: ${msg}`);
      }
    }
  } catch (globalErr) {
    const msg =
      globalErr instanceof Error ? globalErr.message : 'Р“Р»РѕР±Р°Р»СЊРЅР° РїРѕРјРёР»РєР°';
    resultStats.errors.push(msg);
  }

  return resultStats;
}
