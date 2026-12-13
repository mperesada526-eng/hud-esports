'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Newspaper, Radio, Crosshair, Shield, Gamepad2 } from 'lucide-react';
import { GlobalSearchModal } from '@/components/search/GlobalSearchModal';

function HeaderNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentGame = searchParams.get('game');

  const navItems = [
    { href: '/', label: '\u041c\u0430\u0442\u0447-\u0446\u0435\u043d\u0442\u0440', icon: Radio, gameKey: null },
    { href: '/news', label: '\u041d\u043e\u0432\u0438\u043d\u0438', icon: Newspaper, gameKey: 'news' },
    { href: '/?game=cs2', label: 'CS2', icon: Crosshair, gameKey: 'cs2' },
    { href: '/?game=dota2', label: 'Dota 2', icon: Shield, gameKey: 'dota2' },
    { href: '/?game=fortnite', label: 'Fortnite', icon: Gamepad2, gameKey: 'fortnite' },
  ];

  return (
    <nav
      className={
        mobile
          ? 'flex md:hidden items-center gap-1.5 overflow-x-auto px-4 py-2 border-t border-zinc-800/80 bg-[#09090b]'
          : 'hidden md:flex items-center gap-1'
      }
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        let isActive = false;

        if (item.gameKey === 'news') {
          isActive = pathname.startsWith('/news');
        } else if (item.gameKey === null) {
          isActive = pathname === '/' && !currentGame;
        } else {
          isActive = pathname === '/' && currentGame === item.gameKey;
        }

        return (
          <Link
            key={item.label}
            href={item.href}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/90 bg-[#09090b]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-9 h-9 rounded-xl bg-[#09090b] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)] group-hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all">
            <span className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-emerald-400" />
            <span className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-emerald-400" />
            <span className="text-lg font-black text-emerald-500 leading-none">
              H
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-lg font-black tracking-wider text-white leading-none">
              HUD<span className="text-emerald-400">.UA</span>
            </span>
            <span className="text-[10px] font-semibold tracking-widest text-zinc-500 uppercase mt-1">
              CS2 • DOTA 2 • FORTNITE
            </span>
          </div>
        </Link>

        <Suspense fallback={<div className="hidden md:flex h-9 w-80" />}>
          <HeaderNav />
        </Suspense>

        <div className="flex items-center gap-2.5">
          <GlobalSearchModal />

          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{'\u041a\u0438\u0457\u0432 (EET)'}</span>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <HeaderNav mobile />
      </Suspense>
    </header>
  );
}