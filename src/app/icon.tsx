import { ImageResponse } from 'next/og';

export const size = { width: 96,
  height: 96 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '96px',
          height: '96px', borderRadius: '16px', backgroundColor: '#09090b', border: '3px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', fontFamily: 'sans-serif' }}>
        <div style={{ position: 'absolute', top: '6px', left: '6px', width: '8px', height: '8px', borderTop: '2px solid #34d399', borderLeft: '2px solid #34d399' }} />
        <div style={{ position: 'absolute', bottom: '6px', right: '6px', width: '8px', height: '8px', borderBottom: '2px solid #34d399', borderRight: '2px solid #34d399' }} />
        <span style={{ fontSize: '54px', fontWeight: 900, color: '#10b981', lineHeight: 1 }}>H</span>
      </div>
    ),
    { ...size }
  );
}