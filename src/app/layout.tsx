import Script from 'next/script';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'HUD — Кіберспортивний портал, розклад матчів CS2, Dota 2 та Fortnite',
    template: '%s | HUD',
  },
  description:
    'Актуальний розклад матчів, результати, прямі онлайн-трансляції CS2, Dota 2 та Fortnite за київським часом. Всі ігри NAVI, Monte, B8, Passion UA та світового кіберспорту.',
  keywords: [
    'hud кіберспорт',
    'кіберспорт україна',
    'cs2 матчі',
    'dota 2 розклад',
    'fortnite турніри',
    'fncs розклад',
    'navi розклад матчів',
    'monte матчі',
    'b8 esports',
    'кіберспорт онлайн трансляція',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: siteUrl,
    siteName: 'HUD.UA',
    title: 'HUD — Розклад та результати матчів CS2, Dota 2 і Fortnite',
    description:
      'Стежте за матчами українських та світових команд у CS2, Dota 2 та Fortnite. Лайв-результати, склади команд та стріми.',
  },
  icons: {
    icon: [{ url: '/icon', type: 'image/png', sizes: '96x96' }, { url: '/favicon.ico', sizes: 'any' }],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  alternates: {
    canonical: siteUrl,
    types: {
      'application/rss+xml': `/feed.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className="dark">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6000513464538433"
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${inter.variable} min-h-screen flex flex-col bg-[#09090b] text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200`}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: siteUrl, name: 'HUD.UA', alternateName: ['HUD', 'HUD Esports'], inLanguage: 'uk' }, { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'HUD.UA', url: siteUrl, logo: { '@type': 'ImageObject', url: `${siteUrl}/apple-icon`, width: 180, height: 180 } }] }) }} />
        <Header />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <Footer />
      
        <Script src="https://bauval.org/14/1a834a8feedade6025fbaba0d830258b" strategy="afterInteractive" data-cfasync="false" />
      </body>
    </html>
  );
}