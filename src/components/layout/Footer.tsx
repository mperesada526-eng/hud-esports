import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090b] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* О проекте */}
          <div className="space-y-3">
            <div className="font-black text-xl tracking-wider text-white">
              HUD<span className="text-emerald-400">.UA</span>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Український кіберспортивний матч-центр HUD. Розклад ігор,
              результати в реальному часі, склади команд та прямі трансляції
              турнірів з Counter-Strike 2 та Dota 2 за київським часом.
            </p>
          </div>

          {/* Дисциплины */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider">
              Дисципліни
            </h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link
                  href="/?game=cs2"
                  className="hover:text-emerald-400 transition-colors"
                >
                  Матчі Counter-Strike 2 (CS2)
                </Link>
              </li>
              <li>
                <Link
                  href="/?game=dota2"
                  className="hover:text-emerald-400 transition-colors"
                >
                  Матчі Dota 2
                </Link>
              </li>
              <li>
                <Link
                  href="/?ua=1"
                  className="hover:text-amber-400 transition-colors"
                >
                  Українські команди (NAVI, Monte, B8, Passion UA)
                </Link>
              </li>
            </ul>
          </div>

          {/* Правовая информация */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider">
              Інформація
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Усі логотипи команд та назви турнірів належать їхнім відповідним
              власникам. Статистичні дані надаються в інформаційних цілях.
              Інформація на сайті не є закликом до азартних ігор (18+).
            </p>
          </div>
        </div>

        <div className="border-t border-zinc-800/60 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© {currentYear} HUD. Усі права захищено.</p>
          <p>Часовий пояс порталу: Europe/Kyiv</p>
        </div>
      </div>
    </footer>
  );
}