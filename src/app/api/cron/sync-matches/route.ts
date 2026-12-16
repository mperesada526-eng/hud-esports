import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { syncAllMatchesWithPandaScore } from '@/lib/pandascore/sync';
import { generateArticlesForUpcomingMatches, normalizeArticleMarkdown } from '@/lib/gemini/articles';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { generateFortniteNewsArticle } from '@/lib/fortnite/sync';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET missing' }, { status: 500 });
  }

  const authHeader = request.headers.get('authorization');
  const querySecret = request.nextUrl.searchParams.get('secret');
  const isAuthorized = authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret;

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const startTime = Date.now();
    const skipSync = request.nextUrl.searchParams.get('sync') === '0';
    const stats = skipSync
      ? { cs2Synced: 0, dota2Synced: 0, fortniteSynced: 0, errors: [] }
      : await syncAllMatchesWithPandaScore();

    const supabase = createSupabaseAdminClient();
    const { data: dirtyArticles } = await supabase
      .from('articles')
      .select('id, slug, content')
      .ilike('content', '%##%')
      .limit(30);

    for (const art of dirtyArticles || []) {
      const cleaned = normalizeArticleMarkdown(art.content || '');
      if (cleaned && cleaned !== art.content) {
        await supabase.from('articles').update({ content: cleaned }).eq('id', art.id);
        revalidatePath(`/news/${art.slug}`);
      }
    }
    const skipArticles = request.nextUrl.searchParams.get('articles') === '0';
    const [matchArticlesRes, fortniteArticleRes] = skipArticles ? [{ generated: 0, errors: [] }, { generated: 0 }] : await Promise.all([
      generateArticlesForUpcomingMatches(2),
      generateFortniteNewsArticle(),
    ]);
    const durationMs = Date.now() - startTime;

    revalidatePath('/');
    revalidatePath('/news');
    revalidatePath('/news/[slug]', 'page');
    revalidatePath('/tournaments');
    revalidatePath('/feed.xml');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      success: true,
      duration_ms: durationMs,
      timestamp_utc: new Date().toISOString(),
      stats,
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
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Internal error' },
      { status: 500 }
    );
  }
}
