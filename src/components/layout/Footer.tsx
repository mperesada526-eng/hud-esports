import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/90 bg-[#09090b] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="font-black text-white tracking-wider">
            HUD<span className="text-emerald-400">.UA</span>
          </span>
          <span>
            © 2026 Кіберспортивний портал України. Усі матчі вказані за київським часом.
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-4 font-semibold">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Матч-центр
          </Link>
          <Link href="/tournaments" className="hover:text-emerald-400 transition-colors">
            Турніри
          </Link>
          <Link href="/news" className="hover:text-emerald-400 transition-colors">
            Новини
          </Link>
          <Link href="/about" className="hover:text-emerald-400 transition-colors">
            Про редакцію
          </Link>
          <Link href="/privacy" className="hover:text-emerald-400 transition-colors">
            Політика конфіденційності
          </Link>
          <Link href="/terms" className="hover:text-emerald-400 transition-colors">
            Умови використання
          </Link>
        </nav>
      </div>
    </footer>
  );
}
