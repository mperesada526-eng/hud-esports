import { GoogleGenAI, Type } from '@google/genai';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { MatchRecord } from '@/types/database';
import { formatKyivDateTime } from '@/lib/utils/date';

interface GeneratedArticlePayload {
  title: string;
  excerpt: string;
  content: string;
}

const KNOWN_ARTICLE_HEADINGS = [
  '\u0424\u043e\u0440\u043c\u0430 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u0456\u043d\u0442\u0440\u0438\u0433\u0430 \u0437\u0443\u0441\u0442\u0440\u0456\u0447\u0456',
  '\u0424\u043e\u0440\u043c\u0430 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u0456\u043d\u0442\u0440\u0438\u0433\u0430',
  '\u0421\u043a\u043b\u0430\u0434\u0438 \u043a\u043e\u043b\u0435\u043a\u0442\u0438\u0432\u0456\u0432',
  '\u0414\u0435 \u0442\u0430 \u043a\u043e\u043b\u0438 \u0434\u0438\u0432\u0438\u0442\u0438\u0441\u044c \u043e\u043d\u043b\u0430\u0439\u043d',
  '\u0414\u0435 \u0434\u0438\u0432\u0438\u0442\u0438\u0441\u044c \u043e\u043d\u043b\u0430\u0439\u043d',
  '\u041f\u0440\u043e\u0433\u043d\u043e\u0437 \u043d\u0430 \u043c\u0430\u0442\u0447',
  '\u0406\u0441\u0442\u043e\u0440\u0456\u044f \u0437\u0443\u0441\u0442\u0440\u0456\u0447\u0435\u0439 \u0442\u0430 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430',
];

/**
 * Гарантированно разбивает склеенные "## Заголовок Текст..." на чистые H2-строки и абзацы (ASCII-safe)
 */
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

/**
 * Генерирует до `maxArticles` новых SEO-статей на украинском языке для предстоящих матчей
 */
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

    // 2. Ищем предстоящие ВАЖНЫЕ матчи (украинские команды или крупные турниры)
    const { data: upcomingMatches, error: matchesError } = await supabase
      .from('matches')
      .select('*')
      .eq('status', 'not_started')
      .neq('team1_name', 'TBD')
      .neq('team2_name', 'TBD')
      .neq('videogame', 'fortnite')
      .gte('scheduled_at', new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString()).toISOString())
      .order('has_ukrainian_team', { ascending: false })
      .order('scheduled_at', { ascending: true })
      .limit(40);

    if (matchesError || !upcomingMatches) {
      return {
        generated: 0,
        errors: [
          matchesError?.message || 'Не вдалося отримати список матчів для статей',
        ],
      };
    }

    const majorLeagueKeywords = [
      'major',
      'iem',
      'blast',
      'esl',
      'pgl',
      'dreamleague',
      'international',
      'ewc',
      'masters',
      'playoff',
      'final',
    ];

    const candidates = (upcomingMatches as MatchRecord[])
      .filter((m) => {
        if (existingMatchIds.has(m.id)) return false;

        // Строгий фильтр полноты: у ОБЕИХ команд должны быть реальные составы (минимум по 3 игрока)
        const r1 = Array.isArray(m.rosters?.team1) ? m.rosters.team1 : [];
        const r2 = Array.isArray(m.rosters?.team2) ? m.rosters.team2 : [];
        if (r1.length < 3 || r2.length < 3) return false;
        const leagueLower = `${m.league_name || ''} ${m.serie_name || ''}`.toLowerCase();
        const isMajor = majorLeagueKeywords.some((kw) => leagueLower.includes(kw));
        return m.has_ukrainian_team || isMajor;
      })
      .slice(0, maxArticles);

    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
    ];

    for (const match of candidates) {
      try {
        const gameName =
          match.videogame === 'cs2' ? 'Counter-Strike 2 (CS2)' : 'Dota 2';
        const kyivTime = new Intl.DateTimeFormat('uk-UA', {
          timeZone: 'Europe/Kyiv',
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(match.scheduled_at));

        // Подтягиваем реальные завершённые матчи для Data-Driven фактов
        const t1Clean = match.team1_name.replace(/,/g, '');
        const t2Clean = match.team2_name.replace(/,/g, '');
        const [t1Res, t2Res] = await Promise.all([
          supabase
            .from('matches')
            .select('team1_name, team1_score, team2_name, team2_score')
            .eq('videogame', match.videogame)
            .eq('status', 'finished')
            .or(`team1_name.ilike.${t1Clean},team2_name.ilike.${t1Clean}`)
            .order('scheduled_at', { ascending: false })
            .limit(10),
          supabase
            .from('matches')
            .select('team1_name, team1_score, team2_name, team2_score')
            .eq('videogame', match.videogame)
            .eq('status', 'finished')
            .or(`team1_name.ilike.${t2Clean},team2_name.ilike.${t2Clean}`)
            .order('scheduled_at', { ascending: false })
            .limit(10),
        ]);

        const calcForm = (rows: any[] | null, team: string) => {
          if (!rows || rows.length === 0) return 'немає свіжих даних у базі';
          const lower = team.toLowerCase();
          let wins = 0;
          for (const r of rows) {
            const isT1 = (r.team1_name || '').toLowerCase() === lower;
            if (isT1 ? r.team1_score > r.team2_score : r.team2_score > r.team1_score) {
              wins++;
            }
          }
          const wr = Math.round((wins / rows.length) * 100);
          return `${wins} перемог у ${rows.length} останніх матчах (вінрейт ${wr}%)`;
        };

        const t1Stats = calcForm(t1Res.data, match.team1_name);
        const t2Stats = calcForm(t2Res.data, match.team2_name);

        const team1RosterStr =
          match.rosters?.team1?.map((p) => p.name).join(', ') ||
          'основний склад уточнюється';
        const team2RosterStr =
          match.rosters?.team2?.map((p) => p.name).join(', ') ||
          'основний склад уточнюється';

        const prompt = `Ти — аналітик кіберспортивного порталу HUD.UA.
Створи коротке DATA-DRIVEN прев'ю великого матчу українською мовою БЕЗ "води" та загальних фраз. Використовуй тільки реальні цифри нижче:

- Дисципліна: ${gameName}
- Турнір: ${match.league_name}${match.serie_name ? ` (${match.serie_name})` : ''}
- ${match.team1_name}: ${t1Stats} | Склад: ${team1RosterStr}
- ${match.team2_name}: ${t2Stats} | Склад: ${team2RosterStr}
- Формат: BO${match.number_of_games}
- Старт за Києвом: ${kyivTime}

Вимоги:
1. Пиши стисло, фактами та цифрами, грамотною українською мовою.
2. Заголовок (title) до 85 символів, із назвами команд та турніру.
3. excerpt — 1-2 речення з головною статистикою (до 180 символів).
4. content — 3 структуровані блоки через \\n\\n:
\\n\\n## Факти та поточна форма\\n\\n (порівняй реальні вінрейт та серії)
\\n\\n## Склади колективів\\n\\n (перелічи гравців)
\\n\\n## Де та коли дивитись онлайн\\n\\n (вкажи ${kyivTime} за Києвом)`;

        let rawText: string | undefined;
        let lastModelErr: unknown = null;

        for (const modelName of candidateModels) {
          for (let attempt = 0; attempt < 2; attempt++) {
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
              await new Promise((r) => setTimeout(r, 2000));
            }
          }
          if (rawText) break;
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
          content: normalizeArticleMarkdown(parsed.content),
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