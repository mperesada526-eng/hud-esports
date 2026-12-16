import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { syncAllMatchesWithPandaScore } from '@/lib/pandascore/sync';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET ?? ??????????? ?? ???????' }, { status: 500 });
  }

  const authHeader = request.headers.get('authorization');
  const querySecret = request.nextUrl.searchParams.get('secret');

  if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
    return NextResponse.json({ error: '?????? ??????????' }, { status: 401 });
  }

  try {
    const startTime = Date.now();
    const stats = await syncAllMatchesWithPandaScore();

    revalidatePath('/');
    revalidatePath('/tournaments');
    revalidatePath('/cs2');
    revalidatePath('/dota2');
    revalidatePath('/fortnite');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({
      success: true,
      duration_ms: Date.now() - startTime,
      timestamp_utc: new Date().toISOString(),
      stats,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : '??????? ?????????????' },
      { status: 500 }
    );
  }
}
