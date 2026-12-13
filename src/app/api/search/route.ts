import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/slug';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json({ teams: [], matches: [], articles: [] });

  const supabase = createSupabaseServerClient();
  const isNaviAlias = q.toLowerCase() === 'navi';
  const pattern = `%${q}%`;

  const matchOrFilter = isNaviAlias
    ? `team1_name.ilike.%navi%,team2_name.ilike.%navi%,team1_name.ilike.%natus vincere%,team2_name.ilike.%natus vincere%,league_name.ilike.${pattern}`
    : `team1_name.ilike.${pattern},team2_name.ilike.${pattern},league_name.ilike.${pattern}`;

  const [teamsRes, matchesRes, articlesRes] = await Promise.all([
    supabase.from('teams').select('id, slug, name, acronym, logo_url, videogame, is_ukrainian').or(isNaviAlias ? 'name.ilike.%navi%,name.ilike.%natus vincere%,acronym.ilike.%navi%' : `name.ilike.${pattern},acronym.ilike.${pattern}`).limit(5),
    supabase.from('matches').select('id, slug, videogame, status, scheduled_at, league_name, team1_name, team1_logo, team1_score, team2_name, team2_logo, team2_score, has_ukrainian_team').or(matchOrFilter).order('scheduled_at', { ascending: false }).limit(12),
    supabase.from('articles').select('id, slug, title, videogame, league_name, published_at').or(isNaviAlias ? 'title.ilike.%navi%,title.ilike.%natus vincere%,excerpt.ilike.%navi%' : `title.ilike.${pattern},excerpt.ilike.${pattern}`).order('published_at', { ascending: false }).limit(5),
  ]);

  const teamsMap = new Map();
  for (const t of teamsRes.data || []) teamsMap.set(`${t.name.toLowerCase()}-${t.videogame}`, t);

  const lowerQ = q.toLowerCase();
  for (const m of matchesRes.data || []) {
    if (m.videogame === 'fortnite') continue;
    for (const c of [{ name: m.team1_name, logo: m.team1_logo }, { name: m.team2_name, logo: m.team2_logo }]) {
      if (!c.name) continue;
      const lowerName = c.name.toLowerCase();
      const matched = lowerName.includes(lowerQ) || (isNaviAlias && lowerName.includes('natus vincere'));
      const key = `${lowerName}-${m.videogame}`;
      if (matched && !teamsMap.has(key)) {
        teamsMap.set(key, { id: key, slug: slugify(c.name), name: c.name, acronym: null, logo_url: c.logo, videogame: m.videogame, is_ukrainian: Boolean(m.has_ukrainian_team) });
      }
    }
  }

  return NextResponse.json({ teams: Array.from(teamsMap.values()).slice(0, 6), matches: (matchesRes.data || []).slice(0, 6), articles: articlesRes.data || [] });
}
