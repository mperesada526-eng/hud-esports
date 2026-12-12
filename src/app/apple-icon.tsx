import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '180px', height: '180px', borderRadius: '40px', backgroundColor: '#09090b', backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.35), transparent 65%)', border: '6px solid #10b981', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <span style={{ fontSize: '92px', fontWeight: 900, color: '#10b981', lineHeight: 1 }}>H</span>
        <span style={{ fontSize: '20px', fontWeight: 800, color: '#e4e4e7', letterSpacing: '3px', marginTop: '6px' }}>HUD.UA</span>
      </div>
    ),
    { ...size }
  );
}