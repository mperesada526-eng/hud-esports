import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { syncAllMatchesWithPandaScore } from '@/lib/pandascore/sync';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Максимальное время выполнения на Vercel (сек)

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: 'CRON_SECRET не налаштовано на сервері' },
      { status: 500 }
    );
  }

  // Проверяем заголовок Authorization: Bearer <CRON_SECRET> или query-параметр ?secret=<CRON_SECRET>
  const authHeader = request.headers.get('authorization');
  const querySecret = request.nextUrl.searchParams.get('secret');

  const isAuthorized =
    authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret;

  if (!isAuthorized) {
    return NextResponse.json(
      { error: 'Доступ заборонено: невірний токен авторизації' },
      { status: 401 }
    );
  }

  try {
    const startTime = Date.now();
    const stats = await syncAllMatchesWithPandaScore();
    const durationMs = Date.now() - startTime;

    // Сбрасываем кэш главной страницы и карты сайта, чтобы новые матчи появились мгновенно
    revalidatePath('/');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      success: true,
      duration_ms: durationMs,
      timestamp_utc: new Date().toISOString(),
      stats,
    });
  } catch (error) {
    console.error('Критична помилка Cron синхронізації:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Внутрішня помилка сервера під час синхронізації',
      },
      { status: 500 }
    );
  }
}