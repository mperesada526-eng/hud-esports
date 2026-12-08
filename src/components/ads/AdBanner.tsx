interface AdBannerProps {
  slot: 'top-leaderboard' | 'match-sidebar' | 'in-feed';
  className?: string;
}

/**
 * Компонент рекламного плейсхолдера для монетизации (AdSense, партнерские сети, прямые рекламодатели).
 * В будущем сюда легко вставить <script> или партнерский баннер с ссылкой.
 */
export function AdBanner({ slot, className = '' }: AdBannerProps) {
  const dimensionsMap = {
    'top-leaderboard': {
      height: 'min-h-[90px] sm:min-h-[100px]',
      label: 'Рекламний блок 970×90 / Адаптивний банер',
    },
    'match-sidebar': {
      height: 'min-h-[250px] lg:min-h-[300px]',
      label: 'Партнерський блок 300×250 / 300×600',
    },
    'in-feed': {
      height: 'min-h-[90px]',
      label: 'Нативний рекламний слот 728×90',
    },
  };

  const config = dimensionsMap[slot];

  return (
    <aside
      aria-label="Реклама"
      className={`w-full rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 flex flex-col items-center justify-center p-4 text-center relative overflow-hidden ${config.height} ${className}`}
    >
      <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-semibold mb-1">
        Реклама / Партнерський матеріал
      </span>
      <p className="text-xs text-zinc-500">{config.label}</p>
      <p className="text-[11px] text-zinc-600 mt-1">
        Місце для інтеграції Google AdSense або кіберспортивного спонсора
      </p>
    </aside>
  );
}