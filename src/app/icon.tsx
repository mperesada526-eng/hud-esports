import { ImageResponse } from 'next/og';

export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '96px',
          height: '96px',
          borderRadius: '24px',
          backgroundColor: '#09090b',
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.28), rgba(9, 9, 11, 0.96) 72%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 4H84L96 16V84L84 96H16L4 84V16L16 4Z" stroke="#10b981" strokeWidth="4" strokeOpacity="0.45" />
          <path d="M24 22H39V42H61V22H76V78H61V56H39V78H24V22Z" fill="#10b981" />
          <path d="M41 45H59V53H41V45Z" fill="#6ee7b7" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
