import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '180px',
          height: '180px',
          borderRadius: '44px',
          backgroundColor: '#09090b',
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.28), rgba(9, 9, 11, 0.96) 72%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="116" height="116" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 4H84L96 16V84L84 96H16L4 84V16L16 4Z" stroke="#10b981" strokeWidth="3.5" strokeOpacity="0.45" />
          <path d="M24 22H39V42H61V22H76V78H61V56H39V78H24V22Z" fill="#10b981" />
          <path d="M41 45H59V53H41V45Z" fill="#6ee7b7" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
