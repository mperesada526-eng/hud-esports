import { ImageResponse } from 'next/og';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const alt = 'HUD.UA вЂ” РњР°С‚С‡-С†РµРЅС‚СЂ С‚Р° С‚СЂР°РЅСЃР»СЏС†С–СЏ';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function MatchOpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const supabase = createSupabaseServerClient();

  const { data: match } = await supabase
    .from('matches')
    .select(
      'videogame, status, league_name, team1_name, team1_logo, team1_score, team2_name, team2_logo, team2_score'
    )
    .eq('slug', slug)
    .maybeSingle();

  const isFortnite = match?.videogame === 'fortnite';
  const gameTitle =
    match?.videogame === 'cs2'
      ? 'COUNTER-STRIKE 2'
      : match?.videogame === 'fortnite'
      ? 'FORTNITE COMPETITIVE'
      : 'DOTA 2';

  const statusText =
    match?.status === 'running'
      ? 'LIVE РўР РђРќРЎР›РЇР¦Р†РЇ'
      : match?.status === 'finished'
      ? 'РњРђРўР§ Р—РђР’Р•Р РЁР•РќРћ'
      : 'РђРќРћРќРЎ РўРђ Р РћР—РљР›РђР”';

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
            'radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.2), transparent 55%)',
          padding: '52px 64px',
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
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#09090b',
                fontSize: '22px',
                fontWeight: 900,
              }}
            >
              H
            </div>
            <span style={{ fontSize: '26px', fontWeight: 900 }}>HUD.UA</span>
          </div>

          <div
            style={{
              padding: '8px 18px',
              borderRadius: '10px',
              backgroundColor: '#18181b',
              border: '1px solid #3f3f46',
              fontSize: '18px',
              fontWeight: 800,
              color: '#10b981',
            }}
          >
            {gameTitle} вЂў {match?.league_name || 'РўСѓСЂРЅС–СЂ'}
          </div>
        </div>

        {isFortnite ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '20px',
            }}
          >
            {match?.team1_logo && (
              <img
                src={match.team1_logo}
                alt="Fortnite"
                width={110}
                height={110}
                style={{ objectFit: 'contain' }}
              />
            )}
            <div
              style={{
                fontSize: '46px',
                fontWeight: 900,
                color: '#ffffff',
                maxWidth: '980px',
              }}
            >
              {match?.team1_name || 'Fortnite Competitive Tournament'}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                width: '340px',
              }}
            >
              {match?.team1_logo ? (
                <img
                  src={match.team1_logo}
                  alt={match.team1_name || 'Team 1'}
                  width={140}
                  height={140}
                  style={{ objectFit: 'contain' }}
                />
              ) : (
                <div
                  style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '28px',
                    backgroundColor: '#18181b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '42px',
                    fontWeight: 900,
                    color: '#71717a',
                  }}
                >
                  T1
                </div>
              )}
              <span
                style={{
                  fontSize: '30px',
                  fontWeight: 900,
                  textAlign: 'center',
                }}
              >
                {match?.team1_name || 'Team 1'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '64px',
                  fontWeight: 900,
                  color: '#10b981',
                  letterSpacing: '4px',
                }}
              >
                {match?.status === 'not_started'
                  ? 'VS'
                  : `${match?.team1_score ?? 0} : ${match?.team2_score ?? 0}`}
              </div>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  fontSize: '18px',
                  fontWeight: 700,
                }}
              >
                {statusText}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                width: '340px',
              }}
            >
              {match?.team2_logo ? (
                <img
                  src={match.team2_logo}
                  alt={match.team2_name || 'Team 2'}
                  width={140}
                  height={140}
                  style={{ objectFit: 'contain' }}
                />
              ) : (
                <div
                  style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '28px',
                    backgroundColor: '#18181b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '42px',
                    fontWeight: 900,
                    color: '#71717a',
                  }}
                >
                  T2
                </div>
              )}
              <span
                style={{
                  fontSize: '30px',
                  fontWeight: 900,
                  textAlign: 'center',
                }}
              >
                {match?.team2_name || 'Team 2'}
              </span>
            </div>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272a',
            paddingTop: '18px',
            color: '#a1a1aa',
            fontSize: '19px',
          }}
        >
          <span>РџСЂСЏРјР° С‚СЂР°РЅСЃР»СЏС†С–СЏ СѓРєСЂР°С—РЅСЃСЊРєРѕСЋ вЂў РЎРєР»Р°РґРё вЂў РЎС‚Р°С‚РёСЃС‚РёРєР°</span>
          <span style={{ color: '#10b981', fontWeight: 700 }}>hud.com.ua</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

