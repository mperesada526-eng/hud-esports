'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Newspaper, Radio, Crosshair, Shield, Gamepad2 } from 'lucide-react';

export function Header() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Матч-центр', icon: Radio },
    { href: '/news', label: 'Новини', icon: Newspaper },
    { href: '/?game=cs2', label: 'CS2', icon: Crosshair },
    { href: '/?game=dota2', label: 'Dota 2', icon: Shield },
    { href: '/?game=fortnite', label: 'Fortnite', icon: Gamepad2 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/90 bg-[#09090b]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-9 h-9 rounded-xl bg-[#09090b] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)] group-hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all">
            <span className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-emerald-400" />
            <span className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-emerald-400" />
            <span className="text-lg font-black text-emerald-500 leading-none">H</span>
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

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href.split('?')[0]) && item.href !== '/';

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 text-emerald-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Час: Київ (EET)</span>
        </div>
      </div>
    </header>
  );
}