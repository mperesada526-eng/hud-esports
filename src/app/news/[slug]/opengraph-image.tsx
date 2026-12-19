import { ImageResponse } from 'next/og';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'edge';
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
          fontFamily: 'system-ui, -apple-system, sans-serif',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-120px',
            right: '-120px',
            width: '480px',
            height: '480px',
            borderRadius: '9999px',
            background: `radial-gradient(circle, ${accentColor}18 0%, transparent 70%)`,
          }}
        />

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
              padding: '8px 18px',
              borderRadius: '9999px',
              border: `1.5px solid ${accentColor}55`,
              backgroundColor: `${accentColor}12`,
              color: accentColor,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          >
            {gameLabel}
          </div>

          {league && (
            <div
              style={{
                fontSize: 24,
                fontWeight: 500,
                color: '#a1a1aa',
                letterSpacing: '0.02em',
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
            maxWidth: '980px',
          }}
        >
          <div
            style={{
              fontSize: title.length > 68 ? 50 : 60,
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#fafafa',
              letterSpacing: '-0.03em',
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
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: '2px solid #10b981',
                backgroundColor: '#10b98118',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10b981',
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              H
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: '#fafafa',
                letterSpacing: '-0.02em',
              }}
            >
              HUD<span style={{ color: '#10b981' }}>.UA</span>
            </div>
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 500,
              color: '#71717a',
              letterSpacing: '0.02em',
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