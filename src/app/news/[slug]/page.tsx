import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Calendar,
  ChevronRight,
  Trophy,
  Tv,
  ArrowRight,
} from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ArticleRecord, MatchRecord } from '@/types/database';
import { formatKyivDateTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { AdBanner } from '@/components/ads/AdBanner';

export const revalidate = 60;

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getArticleWithMatch(slug: string): Promise<{
  article: ArticleRecord | null;
  match: MatchRecord | null;
}> {
  const supabase = createSupabaseServerClient();

  const { data: articleData, error } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !articleData) {
    return { article: null, match: null };
  }

  const article = articleData as ArticleRecord;
  let match: MatchRecord | null = null;

  if (article.match_id) {
    const { data: matchData } = await supabase
      .from('matches')
      .select('*')
      .eq('id', article.match_id)
      .single();

    if (matchData) {
      match = matchData as MatchRecord;
    }
  }

  return { article, match };
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getArticleWithMatch(slug);

  if (!article) {
    return { title: 'Статтю не знайдено' };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const ogImageUrl = `${siteUrl}/news/${slug}/opengraph-image`;

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `${siteUrl}/news/${slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      url: `${siteUrl}/news/${slug}`,
      publishedTime: article.published_at,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: [ogImageUrl],
    },
  };
}

/**
 * Аккуратно рендерит текст статьи, превращая строки с "## " в стильные H2-подзаголовки
 */
function renderArticleContent(content: string) {
  const blocks = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith('## ')) {
      return (
        <h2
          key={index}
          className="text-lg sm:text-xl font-extrabold text-white pt-4 pb-1"
        >
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }

    return (
      <p
        key={index}
        className="text-sm sm:text-base text-zinc-300 leading-relaxed"
      >
        {block}
      </p>
    );
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { article, match } = await getArticleWithMatch(slug);

  if (!article) {
    notFound();
  }

  const isCs2 = article.videogame === 'cs2';
  const isFortnite = article.videogame === 'fortnite';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const ogImageUrl = `${siteUrl}/news/${slug}/opengraph-image`;

  // JSON-LD микроразметка NewsArticle для Google Discover та Top Stories
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/news/${slug}`,
    },
    headline: article.title,
    description: article.excerpt,
    image: [
      {
        '@type': 'ImageObject',
        url: ogImageUrl,
        width: 1200,
        height: 630,
      },
    ],
    datePublished: article.published_at,
    dateModified: article.published_at,
    author: {
      '@type': 'Organization',
      name: 'Редакція HUD.UA',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'HUD.UA',
      url: siteUrl,
    },
    inLanguage: 'uk',
  };

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Верхний баннер */}
      <AdBanner slot="top-leaderboard" />

      {/* Хлебные крошки */}
      <nav
        aria-label="Навігація"
        className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400"
      >
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          Головна
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <Link href="/news" className="hover:text-emerald-400 transition-colors">
          Новини
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 truncate max-w-[240px] sm:max-w-md">
          {article.title}
        </span>
      </nav>

      {/* Основная сетка: Статья слева + Реклама/Виджет матча справа */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <article className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-8 space-y-5">
          {/* Мета-информация */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span
              className={`px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wider ${
                isCs2
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : isFortnite
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}
            >
              {isCs2 ? 'CS2' : isFortnite ? 'Fortnite' : 'Dota 2'}
            </span>

            {article.league_name && (
              <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                {article.league_name}
              </span>
            )}

            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
              {formatKyivDateTime(article.published_at)} (Київ)
            </span>
          </div>

          {/* Заголовок H1 */}
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
            {article.title}
          </h1>

          {/* Лид-абзац */}
          <p className="text-base sm:text-lg text-zinc-200 font-medium leading-relaxed border-l-4 border-emerald-500 pl-4 py-1 bg-zinc-900/50 rounded-r-lg">
            {article.excerpt}
          </p>

          {/* Крупная обложка 1200x630 в теле статьи (обязательно для Google Discover) */}
          <figure className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <img
              src={`/news/${slug}/opengraph-image`}
              alt={article.title}
              width={1200}
              height={630}
              className="w-full h-auto object-cover"
            />
          </figure>

          {/* Виджет привязанного матча (если есть) */}
          {match && (
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <TeamLogo
                    src={match.team1_logo}
                    alt={match.team1_name}
                    size={36}
                  />
                  <span className="font-bold text-sm sm:text-base text-white">
                    {match.team1_name}
                  </span>
                </div>

                <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-xs font-extrabold text-zinc-400">
                  VS
                </span>

                <div className="flex items-center gap-2">
                  <TeamLogo
                    src={match.team2_logo}
                    alt={match.team2_name}
                    size={36}
                  />
                  <span className="font-bold text-sm sm:text-base text-white">
                    {match.team2_name}
                  </span>
                </div>
              </div>

              <Link
                href={`/match/${match.slug}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs sm:text-sm transition-colors shrink-0"
              >
                <Tv className="w-4 h-4" />
                <span>Сторінка матчу та стрім</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Основной текст статьи */}
          <div className="space-y-4 pt-2 border-t border-zinc-800/80">
            {renderArticleContent(article.content)}
          </div>
        </article>

        {/* Правая колонка с рекламным блоком */}
        <aside className="space-y-6 lg:sticky lg:top-20">
          <AdBanner slot="match-sidebar" />
        </aside>
      </div>
    </div>
  );
}