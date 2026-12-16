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
import { ShareButtons } from '@/components/ui/ShareButtons';

export const revalidate = 60;

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getArticleWithMatch(slug: string): Promise<{
  article: ArticleRecord | null;
  match: MatchRecord | null;
  relatedArticles: ArticleRecord[];
}> {
  const supabase = createSupabaseServerClient();

  const { data: articleData, error } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !articleData) {
    return { article: null, match: null, relatedArticles: [] };
  }

  const article = articleData as ArticleRecord;
  let match: MatchRecord | null = null;

  const [matchRes, relatedRes] = await Promise.all([
    article.match_id
      ? supabase
          .from('matches')
          .select('*')
          .eq('id', article.match_id)
          .single()
      : Promise.resolve({ data: null }),
    supabase
      .from('articles')
      .select('id, slug, title, excerpt, videogame, league_name, published_at')
      .eq('videogame', article.videogame)
      .neq('slug', slug)
      .order('published_at', { ascending: false })
      .limit(3),
  ]);

  if (matchRes.data) {
    match = matchRes.data as MatchRecord;
  }

  return {
    article,
    match,
    relatedArticles: (relatedRes.data || []) as ArticleRecord[],
  };
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getArticleWithMatch(slug);

  if (!article) {
    return { title: '\u0421\u0442\u0430\u0442\u0442\u044e \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e' };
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

function renderArticleContent(content: string) {
  const withBreaks = content
    .replace(/\r\n/g, '\n')
    .replace(/\s*##\s+/g, '\n\n## ');

  const rawBlocks = withBreaks
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const elements: React.ReactNode[] = [];

  rawBlocks.forEach((block, index) => {
    if (block.startsWith('## ')) {
      const withoutHashes = block.replace(/^##\s+/, '').trim();
      const knownHeadings = [
        '????? ?????? ?? ??????? ????????',
        '????? ?????? ?? ???????',
        '?????? ??????????',
        '?? ?? ???? ???????? ??????',
        '?? ???????? ??????',
        '??????? ?? ????',
        '??????? ????????? ?? ??????????',
      ];

      let headingText = withoutHashes;
      let restParagraph = '';

      const matchedKnown = knownHeadings.find((kh) =>
        withoutHashes.toLowerCase().startsWith(kh.toLowerCase())
      );

      if (matchedKnown && withoutHashes.length > matchedKnown.length + 3) {
        headingText = withoutHashes.slice(0, matchedKnown.length).trim();
        restParagraph = withoutHashes.slice(matchedKnown.length).trim();
      } else if (withoutHashes.length > 65) {
        const splitMatch = withoutHashes.match(
          /^([?-?????A-Z][?-?????a-z0-9'?\-]+(?:\s+[?-?????a-z0-9'?\-]+){1,5})\s+([?-?????A-Z][\s\S]+)$/
        );
        if (splitMatch) {
          headingText = splitMatch[1].trim();
          restParagraph = splitMatch[2].trim();
        }
      }

      elements.push(
        <h2
          key={`h-${index}`}
          className="text-lg sm:text-xl font-extrabold text-white pt-4 pb-1"
        >
          {headingText}
        </h2>
      );

      if (restParagraph) {
        elements.push(
          <p
            key={`hp-${index}`}
            className="text-sm sm:text-base text-zinc-300 leading-relaxed"
          >
            {restParagraph}
          </p>
        );
      }
      return;
    }

    elements.push(
      <p
        key={`p-${index}`}
        className="text-sm sm:text-base text-zinc-300 leading-relaxed"
      >
        {block}
      </p>
    );
  });

  return elements;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { article, match, relatedArticles } = await getArticleWithMatch(slug);

  if (!article) {
    notFound();
  }

  const isCs2 = article.videogame === 'cs2';
  const isFortnite = article.videogame === 'fortnite';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const ogImageUrl = `${siteUrl}/news/${slug}/opengraph-image`;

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
      name: '\u0420\u0435\u0434\u0430\u043a\u0446\u0456\u044f HUD.UA',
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

      <AdBanner slot="top-leaderboard" />

      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs text-zinc-400"
      >
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          {'\u0413\u043e\u043b\u043e\u0432\u043d\u0430'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <Link href="/news" className="hover:text-emerald-400 transition-colors">
          {'\u041d\u043e\u0432\u0438\u043d\u0438'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
        <span className="text-zinc-300 truncate max-w-[240px] sm:max-w-md">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <article className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-5 sm:p-8 space-y-5">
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
              {formatKyivDateTime(article.published_at)} ({'\u041a\u0438\u0457\u0432'})
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-zinc-200 font-medium leading-relaxed border-l-4 border-emerald-500 pl-4 py-1 bg-zinc-900/50 rounded-r-lg">
            {article.excerpt}
          </p>

          <figure className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <img
              src={`/news/${slug}/opengraph-image`}
              alt={article.title}
              width={1200}
              height={630}
              className="w-full h-auto object-cover"
            />
          </figure>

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
                <span>{'\u0421\u0442\u043e\u0440\u0456\u043d\u043a\u0430 \u043c\u0430\u0442\u0447\u0443 \u0442\u0430 \u0441\u0442\u0440\u0456\u043c'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          <div className="space-y-4 pt-2 border-t border-zinc-800/80">
            {renderArticleContent(article.content)}
          </div>

          <ShareButtons
            url={`${siteUrl}/news/${slug}`}
            title={article.title}
          />
        </article>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <AdBanner slot="match-sidebar" />
        </aside>
      </div>

      {relatedArticles.length > 0 && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {'\u0421\u0445\u043e\u0436\u0456 \u043d\u043e\u0432\u0438\u043d\u0438 \u0442\u0430 \u0430\u043d\u043e\u043d\u0441\u0438'}
            </h2>
            <Link
              href="/news"
              className="text-xs sm:text-sm font-semibold text-emerald-400 hover:underline"
            >
              {'\u0423\u0441\u0456 \u043d\u043e\u0432\u0438\u043d\u0438 \u2192'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/news/${rel.slug}`}
                className="group rounded-2xl bg-[#18181b] border border-zinc-800/90 hover:border-emerald-500/40 p-4 flex flex-col justify-between gap-3 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-extrabold uppercase text-emerald-400">
                      {rel.videogame === 'cs2'
                        ? 'CS2'
                        : rel.videogame === 'fortnite'
                        ? 'Fortnite'
                        : 'Dota 2'}
                    </span>
                    <span>{formatKyivDateTime(rel.published_at)}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {rel.title}
                  </h3>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2">
                  {rel.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}