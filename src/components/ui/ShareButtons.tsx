'use client';

import { useState } from 'react';
import { Share2, Check, Send } from 'lucide-react';

interface ShareButtonsProps {
  url: string;
  title: string;
}

export function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const telegramShare = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
  const twitterShare = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-800/80">
      <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
        {'\u041f\u043e\u0434\u0456\u043b\u0438\u0442\u0438\u0441\u044f \u043c\u0430\u0442\u0435\u0440\u0456\u0430\u043b\u043e\u043c:'}
      </span>

      <div className="flex items-center gap-2">
        <a
          href={telegramShare}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#229ED9]/15 hover:bg-[#229ED9]/25 border border-[#229ED9]/30 text-[#38bdf8] text-xs font-bold transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Telegram</span>
        </a>

        <a
          href={twitterShare}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold transition-colors"
        >
          <span>X (Twitter)</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">{'\u0421\u043a\u043e\u043f\u0456\u0439\u043e\u0432\u0430\u043d\u043e'}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>{'\u041a\u043e\u043f\u0456\u044e\u0432\u0430\u0442\u0438 \u043f\u043e\u0441\u0438\u043b\u0430\u043d\u043d\u044f'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}