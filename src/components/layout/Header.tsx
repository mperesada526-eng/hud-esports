'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Newspaper, Radio, Trophy } from 'lucide-react';
import { GlobalSearchModal } from '@/components/search/GlobalSearchModal';

export function Header() {
  const pathname = usePathname();
  const isNews = pathname.startsWith('/news');
  const isTournaments = pathname.startsWith('/tournament');
  const isMatchCenter = !isNews && !isTournaments && pathname !== '/about';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/90 bg-[#09090b]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#09090b] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <span className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-emerald-400" />
              <span className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-emerald-400" />
              <span className="text-base sm:text-lg font-black text-emerald-500 leading-none">H</span>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-black tracking-wider text-white leading-none">HUD<span className="text-emerald-400">.UA</span></span>
              <span className="hidden sm:block text-[10px] font-semibold tracking-widest text-zinc-500 uppercase mt-1">CS2 • DOTA 2 • FORTNITE</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link href="/" className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${isMatchCenter ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'text-zinc-300 hover:text-white hover:bg-zinc-900 border border-transparent'}`}>
              <Radio className="w-4 h-4 text-emerald-400" /><span>Матч-центр</span>
            </Link>
            <Link href="/tournaments" className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${isTournaments ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'text-zinc-300 hover:text-white hover:bg-zinc-900 border border-transparent'}`}>
              <Trophy className="w-4 h-4 text-amber-400" /><span>Турніри</span>
            </Link>
            <Link href="/news" className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${isNews ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'text-zinc-300 hover:text-white hover:bg-zinc-900 border border-transparent'}`}>
              <Newspaper className="w-4 h-4 text-emerald-400" /><span>Новини</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <GlobalSearchModal />
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Київ (EET)</span>
            </div>
          </div>
        </div>

        <nav className="grid md:hidden grid-cols-3 gap-1.5 pb-2.5">
          <Link href="/" className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${isMatchCenter ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900/70 text-zinc-300 border border-zinc-800/80'}`}>
            <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" /><span>Матчі</span>
          </Link>
          <Link href="/tournaments" className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${isTournaments ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900/70 text-zinc-300 border border-zinc-800/80'}`}>
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" /><span>Турніри</span>
          </Link>
          <Link href="/news" className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${isNews ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900/70 text-zinc-300 border border-zinc-800/80'}`}>
            <Newspaper className="w-3.5 h-3.5 text-emerald-400 shrink-0" /><span>Новини</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
