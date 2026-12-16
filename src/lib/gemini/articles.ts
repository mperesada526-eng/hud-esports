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
 * Генерирует до `maxArticles` новых SEO-статей на украинском языке для предстоящих матчей
 */
const KNOWN_ARTICLE_HEADINGS = [
  '\u0424\u043e\u0440\u043c\u0430 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u0456\u043d\u0442\u0440\u0438\u0433\u0430 \u0437\u0443\u0441\u0442\u0440\u0456\u0447\u0456',
  '\u0424\u043e\u0440\u043c\u0430 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u0456\u043d\u0442\u0440\u0438\u0433\u0430',
  '\u0421\u043a\u043b\u0430\u0434\u0438 \u043a\u043e\u043b\u0435\u043a\u0442\u0438\u0432\u0456\u0432',
  '\u0414\u0435 \u0442\u0430 \u043a\u043e\u043b\u0438 \u0434\u0438\u0432\u0438\u0442\u0438\u0441\u044c \u043e\u043d\u043b\u0430\u0439\u043d',
  '\u0414\u0435 \u0434\u0438\u0432\u0438\u0442\u0438\u0441\u044c \u043e\u043d\u043b\u0430\u0439\u043d',
  '\u041f\u0440\u043e\u0433\u043d\u043e\u0437 \u043d\u0430 \u043c\u0430\u0442\u0447',
  '\u0406\u0441\u0442\u043e\u0440\u0456\u044f \u0437\u0443\u0441\u0442\u0440\u0456\u0447\u0435\u0439 \u0442\u0430 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430',
];

export function normalizeArticleMarkdown(raw: string): string {
  let text = raw
    .replace(/\r\n/g, '\n')
    .replace(/\s*#{2,3}\s*/g, '\n\n## ');

  for (const heading of KNOWN_ARTICLE_HEADINGS) {
    const needle = `## ${heading} `;
    let pos = 0;
    while ((pos = text.indexOf(needle, pos)) !== -1) {
      const insertAt = pos + `## ${heading}`.length;
      text = text.slice(0, insertAt) + '\n\n' + text.slice(insertAt).replace(/^\s+/, '');
      pos = insertAt + 2;
    }
  }

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

export async function generateArticlesForUpcomingMatches(
  maxArticles: number = 2
): Promise<{ generated: number; errors: string[] }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      generated: 0,
      errors: ['GEMINI_API_KEY не налаштовано у змінних оточення'],
    };
  }

  const supabase = createSupabaseAdminClient();
  const ai = new GoogleGenAI({ apiKey });

  const resultStats = {
    generated: 0,
    errors: [] as string[],
  };

  try {
    // 1. Получаем ID матчей, для которых статьи уже сгенерированы
    const { data: existingArticles } = await supabase
      .from('articles')
      .select('match_id')
      .not('match_id', 'is', null);

    const existingMatchIds = new Set(
      (existingArticles || []).map((a) => a.match_id)
    );

    // 2. Ищем предстоящие матчи с известными командами (не TBD), отдавая приоритет украинским
    const { data: upcomingMatches, error: matchesError } = await supabase
      .from('matches')
      .select('*')
      .eq('status', 'not_started')
      .neq('team1_name', 'TBD')
      .neq('team2_name', 'TBD')
      .neq('videogame', 'fortnite')
      .gte('scheduled_at', new Date().toISOString())
      .order('has_ukrainian_team', { ascending: false })
      .order('scheduled_at', { ascending: true })
      .limit(30);

    if (matchesError || !upcomingMatches) {
      return {
        generated: 0,
        errors: [
          matchesError?.message || 'Не вдалося отримати список матчів для статей',
        ],
      };
    }

    const candidates = (upcomingMatches as MatchRecord[])
      .filter((m) => !existingMatchIds.has(m.id))
      .slice(0, maxArticles);

    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3-flash-preview'];

    for (const match of candidates) {
      try {
        const gameName =
          match.videogame === 'cs2' ? 'Counter-Strike 2 (CS2)' : 'Dota 2';
        const kyivTime = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(match.scheduled_at));

        const team1RosterStr =
          match.rosters?.team1?.map((p) => p.name).join(', ') ||
          'основний склад уточнюється';
        const team2RosterStr =
          match.rosters?.team2?.map((p) => p.name).join(', ') ||
          'основний склад уточнюється';

        const prompt = `Ти — професійний український кіберспортивний журналіст та SEO-редактор.
Напиши цікаву, інформативну та оптимізовану під пошуковий трафік Google статтю-анонс (прев'ю) майбутнього кіберспортивного матчу українською мовою.

Дані про матч:
- Дисципліна: ${gameName}
- Турнір: ${match.league_name}${match.serie_name ? ` (${match.serie_name})` : ''}
- Команда 1: ${match.team1_name} (Склад: ${team1RosterStr})
- Команда 2: ${match.team2_name} (Склад: ${team2RosterStr})
- Дата та час початку: ${kyivTime} за київським часом
- Формат серії: BO${match.number_of_games}
- Наявність української команди або гравців: ${match.has_ukrainian_team ? 'Так' : 'Ні'}

Вимоги до тексту:
1. Пиши живою, грамотною українською мовою без русизмів та канцеляризмів.
2. Заголовок (title) має бути клікабельним та містити назви обох команд, назву гри та ключові слова (напр. "Анонс матчу...", "Протистояння...", "Де дивитись..."). Довжина до 85 символів.
3. Короткий опис (excerpt) — 2 речення (до 180 символів), що розкривають головну інтригу зустрічі.
4. Основний текст (content) — 3–4 змістовні абзаци (обсягом 1500–2200 символів). Використовуй підзаголовки формату "## Заголовок розділу" (наприклад: "## Форма команд та інтрига зустрічі", "## Склади колективів", "## Де та коли дивитись онлайн"). Не використовуй жирного виділення зірочками всередині абзаців, пиши чистим текстом з підзаголовками ##.
5. Обов'язково вкажи точний час початку за Києвом (${kyivTime}) та згадай, що стежити за рахунком і трансляцією можна на нашому кіберспортивному порталі HUD.UA.`;

        let rawText: string | undefined;
        let lastModelErr: unknown = null;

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
                  },
                  required: ['title', 'excerpt', 'content'],
                },
              },
            });

            if (response.text) {
              rawText = response.text;
              break;
            }
          } catch (modelErr) {
            lastModelErr = modelErr;
          }
        }

        if (!rawText) {
          throw lastModelErr instanceof Error
            ? lastModelErr
            : new Error('Порожня відповідь від Gemini API');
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
            `Помилка збереження статті (${match.slug}): ${insertError.message}`
          );
        } else {
          resultStats.generated += 1;
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Невідома помилка генерації';
        resultStats.errors.push(`Gemini помилка для ${match.slug}: ${msg}`);
      }
    }
  } catch (globalErr) {
    const msg =
      globalErr instanceof Error ? globalErr.message : 'Глобальна помилка';
    resultStats.errors.push(msg);
  }

  return resultStats;
}