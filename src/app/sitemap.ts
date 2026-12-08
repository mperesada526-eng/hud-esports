import type { MetadataRoute } from 'next';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const revalidate = 3600; // Обновляем карту сайта раз в час

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?game=cs2`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?game=dota2`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
  ];

  try {
    const supabase = createSupabaseServerClient();

    const [{ data: matches }, { data: teams }, { data: articles }] =
      await Promise.all([
        supabase
          .from('matches')
          .select('slug, updated_at, status')
          .order('scheduled_at', { ascending: false })
          .limit(500),
        supabase
          .from('teams')
          .select('slug, updated_at')
          .order('updated_at', { ascending: false })
          .limit(300),
        supabase
          .from('articles')
          .select('slug, published_at')
          .order('published_at', { ascending: false })
          .limit(300),
      ]);

    const matchRoutes: MetadataRoute.Sitemap = (matches || []).map((m) => ({
      url: `${baseUrl}/match/${m.slug}`,
      lastModified: m.updated_at ? new Date(m.updated_at) : new Date(),
      changeFrequency: m.status === 'finished' ? 'weekly' : 'hourly',
      priority: m.status === 'running' ? 0.9 : 0.8,
    }));

    const teamRoutes: MetadataRoute.Sitemap = (teams || []).map((t) => ({
      url: `${baseUrl}/team/${t.slug}`,
      lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    }));

    const articleRoutes: MetadataRoute.Sitemap = (articles || []).map((a) => ({
      url: `${baseUrl}/news/${a.slug}`,
      lastModified: a.published_at ? new Date(a.published_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    return [...staticRoutes, ...articleRoutes, ...matchRoutes, ...teamRoutes];
  } catch (error) {
    console.error('Помилка генерації sitemap.xml:', error);
    return staticRoutes;
  }
}