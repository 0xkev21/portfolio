import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'Kev | Full-Stack Developer';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#171717',
          color: '#e5e5e5',
          fontFamily: 'sans-serif',
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(96, 165, 250, 0.22), transparent 45%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: 28,
            fontWeight: 600,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px 16px',
              borderRadius: '14px',
              border: '2px solid #60a5fa',
              backgroundColor: 'rgba(96, 165, 250, 0.14)',
              color: '#60a5fa',
              fontFamily: 'monospace',
            }}
          >
            {'|<_'}
          </div>
          <div style={{ display: 'flex', fontFamily: 'monospace' }}>
            <span style={{ color: '#60a5fa' }}>hellokev</span>
            <span>.me</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <span>Kev</span>
            <span style={{ color: '#60a5fa' }}>Full-Stack Developer.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: '#a3a3a3',
              maxWidth: '920px',
            }}
          >
            Shipping fast, reliable apps across web, mobile, and desktop with
            TypeScript, React, Next.js, React Native, Tauri, and SQL.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #262626',
            paddingTop: '24px',
            fontSize: 22,
            color: '#a3a3a3',
            fontFamily: 'monospace',
          }}
        >
          <span>Mandalay, Myanmar</span>
          <span>Projects • Case Studies • Resume</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
