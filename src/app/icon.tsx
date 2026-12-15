import { ImageResponse } from 'next/og';

export const size = {
  width: 96,
  height: 96,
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

export default async function Icon() {
  const fontData = await loadCyberFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: '96px',
          height: '96px',
          borderRadius: '24px',
          backgroundColor: '#09090b',
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.22), rgba(9, 9, 11, 0.96) 72%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          fontFamily: fontData ? '"Chakra Petch"' : 'sans-serif',
        }}
      >
        {/* Минималистичные угловые акценты прицела HUD */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            width: '10px',
            height: '10px',
            borderTop: '2.5px solid rgba(52, 211, 153, 0.65)',
            borderLeft: '2.5px solid rgba(52, 211, 153, 0.65)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            width: '10px',
            height: '10px',
            borderBottom: '2.5px solid rgba(52, 211, 153, 0.65)',
            borderRight: '2.5px solid rgba(52, 211, 153, 0.65)',
          }}
        />

        {/* Крупная кастомная монограмма H */}
        <span
          style={{
            fontSize: '64px',
            fontWeight: 700,
            color: '#10b981',
            lineHeight: 1,
            letterSpacing: '-1px',
            textShadow: '0 0 18px rgba(16, 185, 129, 0.55)',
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