import type { Metadata } from 'next';
import Link from 'next/link';
import { Newspaper, Calendar, ArrowRight, Trophy } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ArticleRecord } from '@/types/database';
import { formatKyivDateTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Кіберспортивні новини, анонси та прогнози матчів CS2, Dota 2 і Fortnite',
  description: 'Свіжі новини кіберспорту України та світу, детальні анонси та прев’ю головних матчів CS2, Dota 2 та Fortnite.',
};

async function getArticles(game?: string, onlyUa?: boolean): Promise<ArticleRecord[]> {
  try {
    const supabase = createSupabaseServerClient();
    let query = supabase.from('articles').select('*').order('published_at', { ascending: false }).limit(42);
    if (game && ['cs2', 'dota2', 'fortnite'].includes(game)) query = query.eq('videogame', game);
    if (onlyUa) query = query.eq('is_ukrainian', true);
    const { data, error } = await query;
    if (error) return [];
    return (data as ArticleRecord[]) || [];
  } catch { return []; }
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ game?: string; ua?: string }> }) {
  const { game, ua } = await searchParams;
  const activeGame = game && ['cs2', 'dota2', 'fortnite'].includes(game) ? game : 'all';
  const onlyUa = ua === '1';
  const articles = await getArticles(activeGame, onlyUa);

  const gameTabs = [
    { id: 'all', label: 'Усі новини' },
    { id: 'cs2', label: 'CS2' },
    { id: 'dota2', label: 'Dota 2' },
    { id: 'fortnite', label: 'Fortnite' },
  ];

  const buildFilterHref = (nextGame: string, nextUa: boolean) => {
    const params = new URLSearchParams();
    if (nextGame !== 'all') params.set('game', nextGame);
    if (nextUa) params.set('ua', '1');
    const qs = params.toString();
    return qs ? `/news?${qs}` : '/news';
  };

  return (
    <div className="space-y-6">
      <AdBanner slot="top-leaderboard" />
      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Newspaper className="w-7 h-7 text-emerald-400" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Новини та анонси матчів</h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Аналітичні прев’ю топових протистоянь з Counter-Strike 2, Dota 2 та Fortnite, огляди складів і розклад прямих трансляцій.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {gameTabs.map((tab) => (
            <Link key={tab.id} href={buildFilterHref(tab.id, onlyUa)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${activeGame === tab.id ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'}`}>{tab.label}</Link>
          ))}
          <Link href={buildFilterHref(activeGame, !onlyUa)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${onlyUa ? 'bg-blue-500/20 border-yellow-400/50 text-yellow-300' : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border-zinc-800'}`}>Україна</Link>
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl bg-[#18181b] border border-zinc-800 p-12 text-center">
          <p className="text-zinc-300 font-semibold">Статті за обраним фільтром готуються до публікації</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article) => {
            const isCs2 = article.videogame === 'cs2';
            const isFortnite = article.videogame === 'fortnite';
            return (
              <Link key={article.id} href={`/news/${article.slug}`}
                className="group rounded-2xl bg-[#18181b] border border-zinc-800/90 hover:border-emerald-500/50 transition-all flex flex-col justify-between overflow-hidden">
                <div>
                  <div className="p-4 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border-b border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${isCs2 ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30' : isFortnite ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'}`}>
                        {isCs2 ? 'CS2' : isFortnite ? 'Fortnite' : 'Dota 2'}
                      </span>
                      {!isFortnite && article.is_ukrainian && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-500/15 border border-yellow-400/30 text-[10px] font-semibold text-yellow-300">UA</span>
                      )}
                    </div>
                    {article.team1_name && article.team2_name && (
                      <div className="flex items-center gap-2">
                        <TeamLogo src={article.team1_logo} alt={article.team1_name} size={24} />
                        {!isFortnite && (<><span className="text-[11px] font-bold text-zinc-500">VS</span><TeamLogo src={article.team2_logo} alt={article.team2_name} size={24} /></>)}
                      </div>
                    )}
                  </div>
                  <div className="p-5 space-y-2.5">
                    {article.league_name && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{article.league_name}</span>
                      </div>
                    )}
                    <h2 className="text-base sm:text-lg font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">{article.title}</h2>
                    <p className="text-xs sm:text-sm text-zinc-400 line-clamp-3 leading-relaxed">{article.excerpt}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-zinc-900/40 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{formatKyivDateTime(article.published_at)}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-0.5 transition-transform">Читати<ArrowRight className="w-3.5 h-3.5" /></span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
