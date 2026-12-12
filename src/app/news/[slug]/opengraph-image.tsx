import { ImageResponse } from 'next/og';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const alt = 'HUD.UA вЂ” РљС–Р±РµСЂСЃРїРѕСЂС‚РёРІРЅС– РЅРѕРІРёРЅРё';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function NewsOpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const supabase = createSupabaseServerClient();

  const { data: article } = await supabase
    .from('articles')
    .select(
      'title, videogame, league_name, team1_name, team1_logo, team2_name, team2_logo'
    )
    .eq('slug', slug)
    .maybeSingle();

  const title = article?.title || 'РљС–Р±РµСЂСЃРїРѕСЂС‚РёРІРЅС– РЅРѕРІРёРЅРё С‚Р° Р°РЅР°Р»С–С‚РёРєР° РЅР° HUD.UA';
  const league = article?.league_name || 'Esports News';
  const game = (article?.videogame || 'cs2').toUpperCase();

  const accentColor =
    article?.videogame === 'cs2'
      ? '#f59e0b'
      : article?.videogame === 'fortnite'
      ? '#60a5fa'
      : '#ef4444';

  const gameLabel =
    article?.videogame === 'cs2'
      ? 'COUNTER-STRIKE 2'
      : article?.videogame === 'fortnite'
      ? 'FORTNITE COMPETITIVE'
      : 'DOTA 2';

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          backgroundImage:
            'radial-gradient(circle at 85% 20%, rgba(16, 185, 129, 0.18), transparent 45%), radial-gradient(circle at 15% 85%, rgba(59, 130, 246, 0.14), transparent 45%)',
          padding: '56px 64px',
          color: '#ffffff',
          fontFamily: 'sans-serif',
          border: '2px solid #27272a',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#09090b',
                fontSize: '24px',
                fontWeight: 900,
              }}
            >
              H
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: '28px',
                  fontWeight: 900,
                  letterSpacing: '1px',
                }}
              >
                HUD.UA
              </span>
              <span style={{ fontSize: '14px', color: '#a1a1aa' }}>
                РљР†Р‘Р•Р РЎРџРћР РўРР’РќРР™ РџРћР РўРђР› РЈРљР РђР‡РќР
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                padding: '10px 20px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: accentColor,
                fontSize: '18px',
                fontWeight: 800,
                letterSpacing: '1px',
              }}
            >
              {gameLabel}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '40px',
            marginTop: '10px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              gap: '18px',
            }}
          >
            <span
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#10b981',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
              }}
            >
              {league}
            </span>
            <div
              style={{
                fontSize: title.length > 65 ? '42px' : '48px',
                fontWeight: 900,
                lineHeight: 1.18,
                color: '#fafafa',
                display: 'flex',
              }}
            >
              {title.length > 105 ? `${title.slice(0, 102)}...` : title}
            </div>
          </div>

          {(article?.team1_logo || article?.team2_logo) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '20px',
                padding: '28px',
                borderRadius: '24px',
                backgroundColor: '#18181b',
                border: '1px solid #27272a',
              }}
            >
              {article.team1_logo && (
                <img
                  src={article.team1_logo}
                  alt={article.team1_name || game}
                  width={110}
                  height={110}
                  style={{ objectFit: 'contain' }}
                />
              )}
              {article.team1_logo && article.team2_logo && (
                <span
                  style={{
                    fontSize: '26px',
                    fontWeight: 900,
                    color: '#71717a',
                  }}
                >
                  VS
                </span>
              )}
              {article.team2_logo && (
                <img
                  src={article.team2_logo}
                  alt={article.team2_name || game}
                  width={110}
                  height={110}
                  style={{ objectFit: 'contain' }}
                />
              )}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272a',
            paddingTop: '20px',
            color: '#a1a1aa',
            fontSize: '20px',
          }}
        >
          <span>РђРЅР°Р»С–С‚РёРєР° вЂў РЎРєР»Р°РґРё РєРѕРјР°РЅРґ вЂў Р РѕР·РєР»Р°Рґ РјР°С‚С‡С–РІ</span>
          <span style={{ color: '#10b981', fontWeight: 700 }}>hud.com.ua</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

