'use client';

interface AdBannerProps {
  slot: 'top-leaderboard' | 'in-feed' | 'match-sidebar';
  className?: string;
}

/**
 * Генерирует безопасный изолированный HTML-документ для Adsterra iframe-баннера,
 * чтобы document.write() работал корректно в Next.js App Router и не конфликтовал между слотами.
 */
function buildAdsterraSrcDoc(key: string, width: number, height: number, src: string): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
    </style>
  </head>
  <body>
    <script type="text/javascript">
      atOptions = {
        'key' : '${key}',
        'format' : 'iframe',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    </script>
    <script type="text/javascript" data-cfasync="false" src="${src}"></script>
  </body>
</html>`;
}

export function AdBanner({ slot, className = '' }: AdBannerProps) {
  // Верхний баннер: на десктопе показываем 728x90, на мобильных — 320x50 от Adsterra
  if (slot === 'top-leaderboard') {
    const desktopBannerHtml = buildAdsterraSrcDoc(
      'f88aacc794b3d73a4cb9c131b523a8d7',
      728,
      90,
      'https://bauval.org/22/f88aacc794b3d73a4cb9c131b523a8d7'
    );

    const mobileBannerHtml = buildAdsterraSrcDoc(
      '561b690a4ac17e1820ed212652b94f0c',
      320,
      50,
      'https://bauval.org/22/561b690a4ac17e1820ed212652b94f0c'
    );

    return (
      <div
        className={`w-full flex flex-col items-center justify-center rounded-xl bg-zinc-900/40 border border-zinc-800/70 py-2.5 px-3 overflow-hidden ${className}`}
      >
        <span className="text-[9px] uppercase tracking-widest text-zinc-600 mb-1 select-none">
          Реклама
        </span>

        {/* Десктопная версия 728x90 (скрывается на узких экранах < 768px) */}
        <div className="hidden md:flex items-center justify-center w-[728px] h-[90px] overflow-hidden rounded">
          <iframe
            title="Adsterra Leaderboard 728x90"
            srcDoc={desktopBannerHtml}
            width={728}
            height={90}
            scrolling="no"
            frameBorder="0"
            className="border-0 overflow-hidden"
          />
        </div>

        {/* Мобильная версия 320x50 (показывается на экранах < 768px) */}
        <div className="flex md:hidden items-center justify-center w-[320px] h-[50px] overflow-hidden rounded">
          <iframe
            title="Adsterra Mobile Banner 320x50"
            srcDoc={mobileBannerHtml}
            width={320}
            height={50}
            scrolling="no"
            frameBorder="0"
            className="border-0 overflow-hidden"
          />
        </div>
      </div>
    );
  }

  // Боковой баннер 300x250 (для правой колонки на странице матча и новостей)
  if (slot === 'match-sidebar') {
    const sidebarBannerHtml = buildAdsterraSrcDoc(
      '4ed7a966d41c1a36271376472f442b90',
      300,
      250,
      'https://bauval.org/22/4ed7a966d41c1a36271376472f442b90'
    );

    return (
      <div
        className={`w-full flex flex-col items-center justify-center rounded-2xl bg-zinc-900/40 border border-zinc-800/70 p-3 overflow-hidden ${className}`}
      >
        <span className="text-[9px] uppercase tracking-widest text-zinc-600 mb-1.5 select-none">
          Реклама
        </span>

        <div className="flex items-center justify-center w-[300px] h-[250px] overflow-hidden rounded-lg">
          <iframe
            title="Adsterra Sidebar Banner 300x250"
            srcDoc={sidebarBannerHtml}
            width={300}
            height={250}
            scrolling="no"
            frameBorder="0"
            className="border-0 overflow-hidden"
          />
        </div>
      </div>
    );
  }

  // Нативный блок внутри ленты матчей (используем адаптивный 320x50 на мобильных и 728x90 на десктопе)
  const inFeedDesktopHtml = buildAdsterraSrcDoc(
    'f88aacc794b3d73a4cb9c131b523a8d7',
    728,
    90,
    'https://bauval.org/22/f88aacc794b3d73a4cb9c131b523a8d7'
  );

  const inFeedMobileHtml = buildAdsterraSrcDoc(
    '561b690a4ac17e1820ed212652b94f0c',
    320,
    50,
    'https://bauval.org/22/561b690a4ac17e1820ed212652b94f0c'
  );

  return (
    <div
      className={`w-full flex flex-col items-center justify-center rounded-xl bg-zinc-900/40 border border-zinc-800/70 py-2.5 px-3 overflow-hidden ${className}`}
    >
      <span className="text-[9px] uppercase tracking-widest text-zinc-600 mb-1 select-none">
        Реклама
      </span>

      <div className="hidden md:flex items-center justify-center w-[728px] h-[90px] overflow-hidden rounded">
        <iframe
          title="Adsterra In-Feed 728x90"
          srcDoc={inFeedDesktopHtml}
          width={728}
          height={90}
          scrolling="no"
          frameBorder="0"
          className="border-0 overflow-hidden"
        />
      </div>

      <div className="flex md:hidden items-center justify-center w-[320px] h-[50px] overflow-hidden rounded">
        <iframe
          title="Adsterra In-Feed Mobile 320x50"
          srcDoc={inFeedMobileHtml}
          width={320}
          height={50}
          scrolling="no"
          frameBorder="0"
          className="border-0 overflow-hidden"
        />
      </div>
    </div>
  );
}