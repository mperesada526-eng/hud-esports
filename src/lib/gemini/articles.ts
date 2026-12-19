import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { MatchRecord } from '@/types/database';
import { slugify } from '@/lib/utils/slug';
import { formatKyivDateTime } from '@/lib/utils/date';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash',
];

export function normalizeArticleMarkdown(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\s*#{2,3}\s*/g, '\n\n## ')
    .replace(/^\s*[\*\-]\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isImportantMatch(m: MatchRecord): boolean {
  if (m.has_ukrainian_team) return true;
  const league = (m.league_name || '').toLowerCase();
  const serie = (m.serie_name || '').toLowerCase();
  const combined = `${league} ${serie}`;
  const importantKeywords = [
    'major',
    'iem',
    'blast',
    'esl',
    'pgl',
    'dreamleague',
    'the international',
    'riyadh',
    'epl',
    'playoff',
    'final',
    'masters',
    'championship',
    'navi',
    'monte',
    'b8',
    'passion',
  ];
  return importantKeywords.some((kw) => combined.includes(kw));
}

async function callGemini(prompt: string): Promise<{
  title: string;
  excerpt: string;
  content: string;
} | null> {
  if (!GEMINI_API_KEY) return null;

  let lastStatus = 0;

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (res.status === 404) {
      lastStatus = 404;
      continue;
    }

    if (!res.ok) {
      throw new Error(`Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const parsed = JSON.parse(text);
    if (!parsed?.title || !parsed?.excerpt || !parsed?.content) return null;

    return {
      title: String(parsed.title).trim(),
      excerpt: String(parsed.excerpt).trim(),
      content: normalizeArticleMarkdown(String(parsed.content)),
    };
  }

  throw new Error(`Gemini API HTTP ${lastStatus || 404} (жодна модель не доступна)`);
}

export async function generateArticlesForUpcomingMatches(
  limitCount = 4
): Promise<{ generated: number; errors: string[] }> {
  const supabase = createSupabaseAdminClient();
  const errors: string[] = [];
  let generated = 0;

  if (!GEMINI_API_KEY) {
    return { generated: 0, errors: ['GEMINI_API_KEY не налаштовано'] };
  }

  try {
    const nowMs = Date.now();
    const minStartIso = new Date(nowMs + 5 * 60 * 60 * 1000).toISOString();
    const maxStartIso = new Date(nowMs + 36 * 60 * 60 * 1000).toISOString();

    const { data: upcomingMatches, error: matchesError } = await supabase
      .from('matches')
      .select('*')
      .eq('status', 'not_started')
      .neq('videogame', 'fortnite')
      .gte('scheduled_at', minStartIso)
      .lte('scheduled_at', maxStartIso)
      .order('scheduled_at', { ascending: true })
      .limit(50);

    if (matchesError || !upcomingMatches || upcomingMatches.length === 0) {
      return { generated: 0, errors: matchesError ? [matchesError.message] : [] };
    }

    const matchIds = upcomingMatches.map((m) => m.id);
    const { data: existingArticles } = await supabase
      .from('articles')
      .select('match_id')
      .in('match_id', matchIds);

    const existingMatchIds = new Set(
      (existingArticles || []).map((a) => a.match_id).filter(Boolean)
    );

    const candidates = (upcomingMatches as MatchRecord[]).filter((m) => {
      if (existingMatchIds.has(m.id)) return false;
      return isImportantMatch(m);
    });

    for (const match of candidates) {
      if (generated >= limitCount) break;

      try {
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

        const t1Rows = t1Res.data || [];
        const t2Rows = t2Res.data || [];

        if (t1Rows.length < 3 || t2Rows.length < 3) {
          continue;
        }

        const calcForm = (rows: any[], team: string) => {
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

        const t1Stats = calcForm(t1Rows, match.team1_name);
        const t2Stats = calcForm(t2Rows, match.team2_name);
        const r1 = Array.isArray(match.rosters?.team1) ? match.rosters!.team1! : [];
        const r2 = Array.isArray(match.rosters?.team2) ? match.rosters!.team2! : [];

        const hasR1 = r1.length >= 3;
        const hasR2 = r2.length >= 3;

        const rosterPromptLines: string[] = [];
        if (hasR1) {
          rosterPromptLines.push(`- Склад ${match.team1_name}: ${r1.map((p) => p.name).join(', ')}`);
        }
        if (hasR2) {
          rosterPromptLines.push(`- Склад ${match.team2_name}: ${r2.map((p) => p.name).join(', ')}`);
        }

        const rosterSectionInstruction =
          hasR1 || hasR2
            ? `\n\n## Склади колективів\n(Згадай ТІЛЬКИ надані вище склади, не вигадуй гравців)`
            : '';

        const gameLabel = match.videogame === 'cs2' ? 'CS2' : 'Dota 2';
        const kyivTime = formatKyivDateTime(match.scheduled_at);

        const prompt = `Ти спортивний редактор українського кіберспортивного порталу HUD.UA.
Напиши живий, читабельний та структурований data-driven прев'ю-текст матчу українською мовою ТІЛЬКИ на основі реальних фактів нижче.

ВАЖЛИВІ ПРАВИЛА ФОРМАТУВАННЯ:
- Пиши ЗВ'ЯЗНИМИ АБЗАЦАМИ (як справжня журналістська стаття), А НЕ сухими списками чи маркерами (* або -).
- ЗАБОРОНЕНО використовувати зірочки * для списків та фрази на кшталт "уточнюється".
- Усі цифри (перемоги, кількість матчів, вінрейт, формат BO, час за Києвом) вплітай природно в речення.

Дані матчу:
- Гра: ${gameLabel}
- Турнір: ${match.league_name}${match.serie_name ? ` (${match.serie_name})` : ''}
- Формат: BO${match.number_of_games}
- Початок: ${kyivTime} за київським часом
- Команда 1: ${match.team1_name} — ${t1Stats}
- Команда 2: ${match.team2_name} — ${t2Stats}
${rosterPromptLines.join('\n')}

Поверни JSON:
{
  "title": "Яскравий SEO-заголовок до 85 символів",
  "excerpt": "Короткий лід 1-2 речення з реальними цифрами",
  "content": "Текст у markdown зв'язними абзацами з розділами:\n\n## Факти та поточна форма\n(1-2 живі абзаци з порівнянням вінрейту та результатів обох команд)${rosterSectionInstruction}\n\n## Де та коли дивитись онлайн\n(1 короткий абзац із датою, часом за Києвом та форматом серії)"
}`;

        const aiResult = await callGemini(prompt);
        if (!aiResult) continue;

        const slug = `anons-${slugify(match.team1_name)}-vs-${slugify(
          match.team2_name
        )}-${String(match.id).slice(-6)}`;

        const { error: insertError } = await supabase.from('articles').insert({
          slug,
          match_id: match.id,
          videogame: match.videogame,
          league_name: match.league_name,
          title: aiResult.title,
          excerpt: aiResult.excerpt,
          content: aiResult.content,
          published_at: new Date().toISOString(),
        });

        if (!insertError) {
          generated++;
        } else {
          errors.push(`DB insert (${match.id}): ${insertError.message}`);
        }
      } catch (err) {
        errors.push(
          `Match ${match.id}: ${err instanceof Error ? err.message : 'unknown error'}`
        );
      }
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'unknown error');
  }

  return { generated, errors };
}