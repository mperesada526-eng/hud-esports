import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  generateArticlesForUpcomingMatches,
  normalizeArticleMarkdown,
} from '@/lib/gemini/articles';
import { generateFortniteNewsArticle } from '@/lib/fortnite/sync';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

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

    // Подчищаем старые статьи со склеенными "## " прямо в базе Supabase
    const { data: dirtyArticles } = await supabase
      .from('articles')
      .select('id, slug, content')
      .ilike('content', '%##%')
      .limit(30);

    for (const art of dirtyArticles || []) {
      const cleaned = normalizeArticleMarkdown(art.content || '');
      if (cleaned && cleaned !== art.content) {
        await supabase
          .from('articles')
          .update({ content: cleaned })
          .eq('id', art.id);
        revalidatePath(`/news/${art.slug}`);
      }
    }

    const [matchArticlesRes, fortniteArticleRes] = await Promise.all([
      generateArticlesForUpcomingMatches(2),
      generateFortniteNewsArticle(),
    ]);

    revalidatePath('/');
    revalidatePath('/news');
    revalidatePath('/news/[slug]', 'page');
    revalidatePath('/feed.xml');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      success: true,
      duration_ms: Date.now() - startTime,
      timestamp_utc: new Date().toISOString(),
      articles: {
        matchesGenerated: matchArticlesRes.generated,
        fortniteGenerated: fortniteArticleRes.generated,
        errors: [
          ...matchArticlesRes.errors,
          ...(fortniteArticleRes.error ? [fortniteArticleRes.error] : []),
        ],
      },
    });
  } catch (error) {
    console.error('Критична помилка Cron генерації новин:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Внутрішня помилка сервера під час генерації новин',
      },
      { status: 500 }
    );
  }
}
