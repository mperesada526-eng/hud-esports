import type { Metadata } from 'next';
import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MatchRecord } from '@/types/database';
import { MatchBoard } from '@/components/matches/MatchBoard';
import { FavoriteTeamsBar } from '@/components/matches/FavoriteTeamsBar';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'CS2 ????? ???????? ? ???????, ????-?????????? ?? ????? ?????????? Counter-Strike 2',
  description: '?????????? ??????? ?????? CS2 (Counter-Strike 2) ?? ???????? ?? ????????? ??? ?? ????????? ?????. ??? ???? NAVI, Monte, B8, Passion UA, Major, ESL ?? BLAST ??????.',
  alternates: { canonical: 'https://hud.com.ua/cs2' },
};

async function getHubMatches(): Promise<MatchRecord[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase
      .from('matches')
      .select('*')
      .eq('videogame', 'cs2')
      .in('status', ['running', 'not_started', 'finished'])
      .order('scheduled_at', { ascending: false })
      .limit(150);

    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const sevenHoursAgo = Date.now() - 7 * 60 * 60 * 1000;

    return ((data as MatchRecord[]) || []).filter((m) => {
      if ((m.team1_name || '').toUpperCase() === 'TBD' && (m.team2_name || '').toUpperCase() === 'TBD') return false;
      if (!m.scheduled_at) return m.status !== 'not_started';
      const t = new Date(m.scheduled_at).getTime();
      if (m.status === 'not_started' && t < oneHourAgo) return false;
      if (m.status === 'running' && t < sevenHoursAgo) return false;
      return true;
    });
  } catch {
    return [];
  }
}

export default async function GameHubPage() {
  const matches = await getHubMatches();

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
            <Link href="/" className="hover:text-emerald-400">???????</Link>
            <span>/</span>
            <span className="text-orange-400 font-bold">Counter-Strike 2 (CS2)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ??????? ?? ?????????? ??????{' '}
            <span className="text-orange-400">Counter-Strike 2 (CS2)</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            ??? ????????? ???? CS2 ?? ????????? ?????: ??????? NAVI, Monte, B8, Passion UA, ??????? ESL, BLAST ?? IEM.
          </p>
        </div>
      </div>

      <FavoriteTeamsBar matches={matches} />
      <MatchBoard initialMatches={matches} initialGame="cs2" />
    </div>
  );
}
