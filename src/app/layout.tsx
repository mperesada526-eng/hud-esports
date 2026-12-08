import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'HUD — Кіберспортивний портал, розклад матчів CS2 та Dota 2',
    template: '%s | HUD',
  },
  description:
    'Актуальний розклад матчів, результати, прямі онлайн-трансляції CS2 та Dota 2 за київським часом. Всі ігри NAVI, Monte, B8, Passion UA та світового кіберспорту.',
  keywords: [
    'hud кіберспорт',
    'кіберспорт україна',
    'cs2 матчі',
    'dota 2 розклад',
    'navi розклад матчів',
    'monte матчі',
    'b8 esports',
    'кіберспорт онлайн трансляція',
  ],
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: siteUrl,
    siteName: 'HUD',
    title: 'HUD — Розклад та результати матчів CS2 і Dota 2',
    description:
      'Стежте за матчами українських та світових команд у CS2 та Dota 2. Лайв-результати, склади команд та стріми.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className="dark">
      <body
        className={`${inter.variable} min-h-screen flex flex-col bg-[#09090b] text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200`}
      >
        <Header />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <Footer />

        {/* Monetag Vignette Banner (Zone: 12451699) */}
        <Script
          id="monetag-vignette"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(s){s.dataset.zone='12451699',s.src='https://n6wxm.com/vignette.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))`,
          }}
        />
      </body>
    </html>
  );
}