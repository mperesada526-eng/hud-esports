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
  title: 'Кіберспортивні новини, анонси та прогнози матчів CS2 і Dota 2',
  description:
    'Свіжі новини кіберспорту України та світу, детальні анонси та прев’ю головних матчів CS2 та Dota 2 за участю NAVI, Monte, B8 і Passion UA.',
};

async function getArticles(): Promise<ArticleRecord[]> {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(40);

    if (error) {
      console.error('Помилка завантаження новин:', error.message);
      return [];
    }

    return (data as ArticleRecord[]) || [];
  } catch {
    return [];
  }
}

export default async function NewsPage() {
  const articles = await getArticles();

  return (
    <div className="space-y-6">
      {/* Верхний рекламный баннер */}
      <AdBanner slot="top-leaderboard" />

      {/* Заголовок раздела */}
      <div className="pt-2">
        <div className="flex items-center gap-2.5">
          <Newspaper className="w-7 h-7 text-emerald-400" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Новини та анонси матчів
          </h1>
        </div>
        <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
          Аналітичні прев’ю топових протистоянь з Counter-Strike 2 та Dota 2,
          огляди складів та розклад прямих трансляцій.
        </p>
      </div>

      {/* Список статей */}
      {articles.length === 0 ? (
        <div className="rounded-2xl bg-[#18181b] border border-zinc-800 p-12 text-center">
          <p className="text-zinc-300 font-semibold">
            Статті готуються до публікації
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            Нові анонси з’являться автоматично після найближчого оновлення
            розкладу матчів.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article) => {
            const isCs2 = article.videogame === 'cs2';

            return (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="group rounded-2xl bg-[#18181b] border border-zinc-800/90 hover:border-emerald-500/50 transition-all flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Визуальная шапка карточки с логотипами команд */}
                  <div className="p-4 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border-b border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                          isCs2
                            ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                            : 'bg-red-500/15 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {isCs2 ? 'CS2' : 'Dota 2'}
                      </span>

                      {article.is_ukrainian && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-500/15 border border-yellow-400/30 text-[10px] font-semibold text-yellow-300">
                          🇺🇦 UA
                        </span>
                      )}
                    </div>

                    {/* Логотипы играющих команд */}
                    {article.team1_name && article.team2_name && (
                      <div className="flex items-center gap-2">
                        <TeamLogo
                          src={article.team1_logo}
                          alt={article.team1_name}
                          size={24}
                        />
                        <span className="text-[11px] font-bold text-zinc-500">
                          VS
                        </span>
                        <TeamLogo
                          src={article.team2_logo}
                          alt={article.team2_name}
                          size={24}
                        />
                      </div>
                    )}
                  </div>

                  {/* Заголовок и лид */}
                  <div className="p-5 space-y-2.5">
                    {article.league_name && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{article.league_name}</span>
                      </div>
                    )}

                    <h2 className="text-base sm:text-lg font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                      {article.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-zinc-400 line-clamp-3 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                {/* Подвал карточки */}
                <div className="px-5 py-3.5 bg-zinc-900/40 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatKyivDateTime(article.published_at)}
                  </span>

                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                    Читати
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}