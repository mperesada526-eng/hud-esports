import Link from 'next/link';
import { Crosshair, Flame, Gamepad2, Newspaper, Radio, Shield } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Логотип HUD */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-orange-500 p-[1px]">
            <div className="w-full h-full bg-[#09090b] rounded-[7px] flex items-center justify-center group-hover:bg-zinc-900 transition-colors">
              <Flame className="w-5 h-5 text-emerald-400 group-hover:text-orange-400 transition-colors" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xl tracking-wider text-white leading-none">
              HUD<span className="text-emerald-400">.UA</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 mt-0.5">
              CS2 • Dota 2 • Fortnite
            </span>
          </div>
        </Link>

        {/* Навигация */}
        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          <Link
            href="/"
            className="text-zinc-200 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <Radio className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Матч-центр</span>
            <span className="sm:hidden">Матчі</span>
          </Link>
          <Link
            href="/news"
            className="text-zinc-200 hover:text-emerald-400 transition-colors flex items-center gap-1.5"
          >
            <Newspaper className="w-4 h-4 text-emerald-400" />
            <span>Новини</span>
          </Link>
          <Link
            href="/?game=cs2"
            className="hidden md:flex text-zinc-400 hover:text-orange-400 transition-colors items-center gap-1.5"
          >
            <Crosshair className="w-4 h-4 text-orange-400" />
            CS2
          </Link>
          <Link
            href="/?game=dota2"
            className="hidden md:flex text-zinc-400 hover:text-red-400 transition-colors items-center gap-1.5"
          >
            <Shield className="w-4 h-4 text-red-400" />
            Dota 2
          </Link>
          <Link
            href="/?game=fortnite"
            className="hidden md:flex text-zinc-400 hover:text-purple-400 transition-colors items-center gap-1.5"
          >
            <Gamepad2 className="w-4 h-4 text-purple-400" />
            Fortnite
          </Link>
        </nav>

        {/* Индикатор часового пояса */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Час: Київ (EET)</span>
          </div>
        </div>
      </div>
    </header>
  );
}
