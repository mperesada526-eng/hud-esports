import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const revalidate = 300;

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';
  const supabase = createSupabaseServerClient();

  const { data: articles } = await supabase
    .from('articles')
    .select('slug, title, excerpt, videogame, league_name, published_at')
    .order('published_at', { ascending: false })
    .limit(50);

  const itemsXml = (articles || [])
    .map((article) => {
      const link = `${siteUrl}/news/${article.slug}`;
      const imageUrl = `${siteUrl}/news/${article.slug}/opengraph-image`;
      const pubDate = new Date(article.published_at).toUTCString();
      const category =
        article.videogame === 'cs2'
          ? 'CS2'
          : article.videogame === 'fortnite'
          ? 'Fortnite'
          : 'Dota 2';

      return `
    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(category)}</category>
      ${article.league_name ? `<category>${escapeXml(article.league_name)}</category>` : ''}
      <description>${escapeXml(article.excerpt || article.title)}</description>
      <media:content url="${escapeXml(imageUrl)}" medium="image" type="image/png" width="1200" height="630" />
      <enclosure url="${escapeXml(imageUrl)}" type="image/png" length="150000" />
    </item>`;
    })
    .join('');

  const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>HUD.UA - Esports News CS2, Dota 2 &amp; Fortnite</title>
    <link>${escapeXml(siteUrl)}</link>
    <atom:link href="${escapeXml(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
    <description>Esports news, match previews, NAVI, Monte, B8, CS2, Dota 2 and Fortnite schedule.</description>
    <language>uk</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rssFeed, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}