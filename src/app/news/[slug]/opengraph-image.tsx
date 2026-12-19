import { ImageResponse } from 'next/og';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const alt = 'HUD.UA — Новини кіберспорту';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createSupabaseServerClient();

  const { data: article } = await supabase
    .from('articles')
    .select('title, videogame, league_name')
    .eq('slug', slug)
    .single();

  const title = article?.title || 'Новини та аналітика кіберспорту';
  const videogame = article?.videogame || 'cs2';
  const league = article?.league_name || '';

  const gameLabel =
    videogame === 'fortnite'
      ? 'FORTNITE'
      : videogame === 'dota2'
      ? 'DOTA 2'
      : 'CS2';

  const accentColor =
    videogame === 'fortnite'
      ? '#38bdf8'
      : videogame === 'dota2'
      ? '#f87171'
      : '#fb923c';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          padding: '72px 80px',
          borderTop: `6px solid ${accentColor}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 20px',
              borderRadius: '9999px',
              border: `2px solid ${accentColor}`,
              backgroundColor: '#18181b',
              color: accentColor,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {gameLabel}
          </div>

          {league && (
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 500,
                color: '#a1a1aa',
              }}
            >
              {league.length > 42 ? `${league.slice(0, 42)}…` : league}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '1000px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 68 ? 48 : 58,
              fontWeight: 800,
              lineHeight: 1.2,
              color: '#fafafa',
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272a',
            paddingTop: '32px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                border: '2px solid #10b981',
                backgroundColor: '#064e3b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10b981',
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              H
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 30,
                fontWeight: 800,
                color: '#fafafa',
              }}
            >
              HUD
              <span style={{ color: '#10b981' }}>.UA</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 22,
              fontWeight: 500,
              color: '#71717a',
            }}
          >
            CS2 • Dota 2 • Fortnite
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}