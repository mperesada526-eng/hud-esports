import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

async function loadCyberFont() {
  try {
    const res = await fetch(
      'https://fonts.gstatic.com/s/chakrapetch/v11/cIf9MaFLtkE3EjaG9I16-94n7n0.woff'
    );
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function AppleIcon() {
  const fontData = await loadCyberFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: '180px',
          height: '180px',
          borderRadius: '44px',
          backgroundColor: '#09090b',
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.25), rgba(9, 9, 11, 0.96) 72%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          fontFamily: fontData ? '"Chakra Petch"' : 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '22px',
            left: '22px',
            width: '18px',
            height: '18px',
            borderTop: '4px solid rgba(52, 211, 153, 0.65)',
            borderLeft: '4px solid rgba(52, 211, 153, 0.65)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '22px',
            right: '22px',
            width: '18px',
            height: '18px',
            borderBottom: '4px solid rgba(52, 211, 153, 0.65)',
            borderRight: '4px solid rgba(52, 211, 153, 0.65)',
          }}
        />

        <span
          style={{
            fontSize: '122px',
            fontWeight: 700,
            color: '#10b981',
            lineHeight: 1,
            textShadow: '0 0 28px rgba(16, 185, 129, 0.55)',
          }}
        >
          H
        </span>
      </div>
    ),
    {
      ...size,
      fonts: fontData
        ? [
            {
              name: 'Chakra Petch',
              data: fontData,
              style: 'normal',
              weight: 700,
            },
          ]
        : [],
    }
  );
}