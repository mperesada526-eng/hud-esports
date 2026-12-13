import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/90 bg-[#09090b] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <Link href="/" className="font-black text-sm text-white tracking-wider">
            HUD<span className="text-emerald-400">.UA</span>
          </Link>
          <span>
            {'\u00a9'} {new Date().getFullYear()} {'\u041a\u0456\u0431\u0435\u0440\u0441\u043f\u043e\u0440\u0442\u0438\u0432\u043d\u0438\u0439 \u043f\u043e\u0440\u0442\u0430\u043b \u0423\u043a\u0440\u0430\u0457\u043d\u0438. \u0423\u0441\u0456 \u043c\u0430\u0442\u0447\u0456 \u0432\u043a\u0430\u0437\u0430\u043d\u0456 \u0437\u0430 \u043a\u0438\u0457\u0432\u0441\u044c\u043a\u0438\u043c \u0447\u0430\u0441\u043e\u043c.'}
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-4 font-medium">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            {'\u041c\u0430\u0442\u0447-\u0446\u0435\u043d\u0442\u0440'}
          </Link>
          <Link href="/news" className="hover:text-emerald-400 transition-colors">
            {'\u041d\u043e\u0432\u0438\u043d\u0438'}
          </Link>
          <Link href="/about" className="hover:text-emerald-400 transition-colors">
            {'\u041f\u0440\u043e \u0440\u0435\u0434\u0430\u043a\u0446\u0456\u044e \u0442\u0430 \u043a\u043e\u043d\u0442\u0430\u043a\u0442\u0438'}
          </Link>
          <a href="/feed.xml" className="hover:text-emerald-400 transition-colors">
            RSS
          </a>
        </nav>
      </div>
    </footer>
  );
}