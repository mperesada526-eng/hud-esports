import { NextRequest, NextResponse } from 'next/server';
import { generateArticlesForUpcomingMatches } from '@/lib/gemini/articles';
import { generateFortniteNewsArticle } from '@/lib/fortnite/sync';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const querySecret = request.nextUrl.searchParams.get('secret');
    const cronSecret = process.env.CRON_SECRET;

    const isAuthorized = cronSecret && (authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret);
    if (!isAuthorized) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const startTime = Date.now();
    const [esportsResult, fortniteResult] = await Promise.all([
      generateArticlesForUpcomingMatches(2),
      generateFortniteNewsArticle(),
    ]);

    return NextResponse.json({
      success: true,
      duration_ms: Date.now() - startTime,
      timestamp_utc: new Date().toISOString(),
      result: {
        generated: esportsResult.generated + fortniteResult.generated,
        fortniteGenerated: fortniteResult.generated,
        errors: [...esportsResult.errors, ...(fortniteResult.error ? [fortniteResult.error] : [])],
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Error' }, { status: 500 });
  }
}
