import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MatchRecord } from '@/types/database';
import { MatchBoard } from '@/components/matches/MatchBoard';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60; // Обновляем кэш главной страницы каждые 60 секунд

interface HomePageProps {
  searchParams: Promise<{
    game?: string;
    ua?: string;
  }>;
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

    if (error) {
      console.error('Помилка завантаження матчів із Supabase:', error.message);
      return [];
    }

    const rawMatches = (data as MatchRecord[]) || [];

    // Отсекаем зависшие матчи:
    // 1. "Ближайшие" (not_started), которые должны были начаться больше 1 часа назад
    // 2. "LIVE" (running), которые начались больше 7 часов назад
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const sevenHoursAgo = Date.now() - 7 * 60 * 60 * 1000;

    return rawMatches.filter((match) => {
      if (!match.scheduled_at) return match.status !== 'not_started';
      const startTime = new Date(match.scheduled_at).getTime();

      if (match.status === 'not_started' && startTime < oneHourAgo) {
        return false;
      }

      if (match.status === 'running' && startTime < sevenHoursAgo) {
        return false;
      }

      return true;
    });
  } catch (err) {
    console.error('Помилка підключення до Supabase:', err);
    return [];
  }
}

const filterTbdMatches = (list: any[]) => (list || []).filter((m) => !(m.team1_name === "TBD" && m.team2_name === "TBD"));

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const matches = await getMatchesFromSupabase();

  return (
    <div className="space-y-6">
      {/* Верхний горизонтальный рекламный баннер */}
      <AdBanner slot="top-leaderboard" />

      {/* Hero-заголовок для SEO и пользователей */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Розклад та результати матчів{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-orange-400">
              CS2 і Dota 2
            </span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Слідкуйте за матчами NAVI, Monte, B8, Passion UA та світових грандів
            кіберспорту. Усі трансляції та початок ігор вказані за київським
            часом.
          </p>
        </div>
      </div>

      {/* Интерактивная доска матчей */}
      <MatchBoard
        initialMatches={matches}
        initialGame={resolvedParams.game}
        initialOnlyUa={resolvedParams.ua === '1'}
      />
    </div>
  );
}