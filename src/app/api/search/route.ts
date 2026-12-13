import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') || '').trim();

  if (q.length < 2) {
    return NextResponse.json({ teams: [], matches: [], articles: [] });
  }

  const supabase = createSupabaseServerClient();
  const pattern = `%${q}%`;

  const [teamsRes, matchesRes, articlesRes] = await Promise.all([
    supabase
      .from('teams')
      .select('id, slug, name, acronym, logo_url, videogame, is_ukrainian')
      .or(`name.ilike.${pattern},acronym.ilike.${pattern}`)
      .limit(5),
    supabase
      .from('matches')
      .select(
        'id, slug, videogame, status, scheduled_at, league_name, team1_name, team1_logo, team1_score, team2_name, team2_logo, team2_score'
      )
      .or(
        `team1_name.ilike.${pattern},team2_name.ilike.${pattern},league_name.ilike.${pattern}`
      )
      .order('scheduled_at', { ascending: false })
      .limit(6),
    supabase
      .from('articles')
      .select('id, slug, title, videogame, league_name, published_at')
      .or(`title.ilike.${pattern},excerpt.ilike.${pattern}`)
      .order('published_at', { ascending: false })
      .limit(5),
  ]);

  return NextResponse.json({
    teams: teamsRes.data || [],
    matches: matchesRes.data || [],
    articles: articlesRes.data || [],
  });
}