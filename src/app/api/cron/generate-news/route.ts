import { NextRequest, NextResponse } from 'next/server';
import { generateArticlesForUpcomingMatches } from '@/lib/gemini/articles';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const querySecret = request.nextUrl.searchParams.get('secret');
    const cronSecret = process.env.CRON_SECRET;

    const isAuthorized =
      cronSecret &&
      (authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret);

    if (!isAuthorized) {
      return NextResponse.json(
        { error: 'Unauthorized: неверный CRON_SECRET' },
        { status: 401 }
      );
    }

    const startTime = Date.now();
    const result = await generateArticlesForUpcomingMatches(2);
    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      duration_ms: durationMs,
      timestamp_utc: new Date().toISOString(),
      result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Ошибка при генерации новостей';
    console.error('[CRON generate-news] Критическая ошибка:', message);

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
