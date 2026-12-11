'use client';

import { useState, useEffect } from 'react';
import { Tv, ExternalLink, Radio, Play } from 'lucide-react';
import { StreamItem, VideogameType } from '@/types/database';

interface StreamPlayerProps {
  streams: StreamItem[];
  team1Name: string;
  team2Name: string;
  videogame: VideogameType;
  status: string;
}

function buildSafeEmbedUrl(stream: StreamItem, hostname: string): string | null {
  try {
    const raw = stream.raw_url || '';

    if (raw.includes('twitch.tv/')) {
      const urlObj = new URL(raw);
      const channel = urlObj.pathname.replace(/\//g, '').trim();
      if (channel) {
        return `https://player.twitch.tv/?channel=${encodeURIComponent(
          channel
        )}&parent=${encodeURIComponent(hostname)}&autoplay=false`;
      }
    }

    if (raw.includes('youtube.com/watch')) {
      const urlObj = new URL(raw);
      const videoId = urlObj.searchParams.get('v');
      if (videoId) {
        return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      }
    }

    if (raw.includes('youtu.be/')) {
      const urlObj = new URL(raw);
      const videoId = urlObj.pathname.replace(/\//g, '').trim();
      if (videoId) {
        return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      }
    }

    if (stream.embed_url) {
      const embedObj = new URL(stream.embed_url);
      if (embedObj.hostname.includes('twitch.tv')) {
        embedObj.searchParams.set('parent', hostname);
        embedObj.searchParams.set('autoplay', 'false');
      }
      return embedObj.toString();
    }

    return null;
  } catch {
    return null;
  }
}

export function StreamPlayer({
  streams,
  team1Name,
  team2Name,
  videogame,
  status,
}: StreamPlayerProps) {
  const validStreams = Array.isArray(streams) ? streams : [];
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hostname, setHostname] = useState<string>('localhost');

  const isCs2 = videogame === 'cs2';
  const isFortnite = videogame === 'fortnite';

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname) {
      setHostname(window.location.hostname);
    }
  }, []);

  const currentStream = validStreams[selectedIndex] || null;
  const embedSrc = currentStream
    ? buildSafeEmbedUrl(currentStream, hostname)
    : null;

  const fallbackTwitchUrl = isCs2
    ? 'https://www.twitch.tv/cs2_maincast'
    : isFortnite
    ? 'https://www.twitch.tv/fortnite'
    : 'https://www.twitch.tv/dota2_maincast';

  const youtubeSearchQuery = encodeURIComponent(
    isFortnite
      ? `${team1Name} Fortnite FNCS трансляція`
      : `${team1Name} ${team2Name} ${isCs2 ? 'CS2' : 'Dota 2'} трансляція українською Maincast`
  );
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${youtubeSearchQuery}`;

  const getLanguageBadge = (lang: string) => {
    const code = lang.toLowerCase();
    if (code === 'uk') return '🇺🇦 Українська';
    if (code === 'en') return '🇬🇧 English';
    return `🌐 ${code.toUpperCase()}`;
  };

  return (
    <section className="rounded-2xl bg-[#18181b] border border-zinc-800/90 overflow-hidden">
      <div className="p-4 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Tv className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base sm:text-lg font-bold text-white">
            {isFortnite ? 'Онлайн-трансляція турніру' : 'Онлайн-трансляція матчу'}
          </h2>
          {status === 'running' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold">
              <Radio className="w-3 h-3 animate-pulse" />
              В ефірі
            </span>
          )}
        </div>

        {validStreams.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {validStreams.map((stream, idx) => (
              <button
                key={`${stream.raw_url}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedIndex === idx
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {getLanguageBadge(stream.language)}
              </button>
            ))}
          </div>
        )}
      </div>

      {embedSrc ? (
        <div className="relative w-full aspect-video bg-black">
          <iframe
            src={embedSrc}
            title={
              isFortnite
                ? `Трансляція турніру ${team1Name}`
                : `Трансляція матчу ${team1Name} проти ${team2Name}`
            }
            className="w-full h-full border-0"
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        </div>
      ) : (
        <div className="p-8 sm:p-12 bg-zinc-950/80 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
            <Play className="w-6 h-6 text-emerald-400 ml-0.5" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-zinc-100">
            {status === 'finished'
              ? 'Пряма трансляція завершена'
              : isFortnite
              ? 'Офіційний плеєр турніру з’явиться перед стартом лобі'
              : 'Офіційний плеєр з’явиться перед початком гри'}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-md">
            {isFortnite ? (
              <>
                Ви можете перейти на офіційний канал{' '}
                <strong className="text-zinc-200">Fortnite Competitive</strong>{' '}
                на Twitch або знайти запис турніру на YouTube.
              </>
            ) : (
              <>
                Ви можете перейти на офіційний українськомовний канал студії{' '}
                <strong className="text-zinc-200">Maincast</strong> або знайти
                запис гри на YouTube.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <a
              href={fallbackTwitchUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9146FF] hover:bg-[#7c2cf5] text-white text-sm font-semibold transition-colors"
            >
              <span>
                {isFortnite ? 'Twitch Fortnite Official' : 'Twitch Maincast (UA)'}
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href={youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 text-sm font-semibold transition-colors"
            >
              <span>Знайти на YouTube</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      <div className="px-4 py-3 bg-zinc-900/60 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <span>
          {isFortnite
            ? 'Офіційна трансляція турніру:'
            : 'Українська студія трансляцій:'}{' '}
          <a
            href={fallbackTwitchUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-emerald-400 hover:underline font-medium"
          >
            {isFortnite
              ? 'Fortnite Competitive (Twitch)'
              : `Maincast (${isCs2 ? 'CS2' : 'Dota 2'})`}
          </a>
        </span>

        {currentStream?.raw_url && (
          <a
            href={currentStream.raw_url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
          >
            <span>Відкрити джерело стріму</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </section>
  );
}