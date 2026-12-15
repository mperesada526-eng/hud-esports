import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MatchRecord } from '@/types/database';
import { MatchBoard } from '@/components/matches/MatchBoard';
import { FavoriteTeamsBar } from '@/components/matches/FavoriteTeamsBar';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface HomePageProps {
  searchParams: Promise<{ game?: string; ua?: string }>;
}

async function getMatchesFromSupabase(): Promise<MatchRecord[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .in('status', ['running', 'not_started', 'finished'])
      .order('scheduled_at', { ascending: false })
      .limit(180);

    if (error) return [];
    const rawMatches = (data as MatchRecord[]) || [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const sevenHoursAgo = Date.now() - 7 * 60 * 60 * 1000;

    return rawMatches.filter((match) => {
      const t1 = (match.team1_name || '').trim().toUpperCase();
      const t2 = (match.team2_name || '').trim().toUpperCase();
      if (t1 === 'TBD' && t2 === 'TBD') return false;
      if (!match.scheduled_at) return match.status !== 'not_started';
      const startTime = new Date(match.scheduled_at).getTime();
      if (match.status === 'not_started' && startTime < oneHourAgo) return false;
      if (match.status === 'running' && startTime < sevenHoursAgo) return false;
      return true;
    });
  } catch { return []; }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const matches = await getMatchesFromSupabase();

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Розклад та результати матчів{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-orange-400">
              CS2, Dota 2 і Fortnite
            </span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Слідкуйте за матчами NAVI, Monte, B8, Passion UA та світових грандів кіберспорту. Усі трансляції та початок ігор вказані за київським часом.
          </p>
        </div>
      </div>

      <FavoriteTeamsBar matches={matches} />

      <MatchBoard
        initialMatches={matches}
        initialGame={resolvedParams.game}
        initialOnlyUa={resolvedParams.ua === '1'}
      />
    </div>
  );
}
