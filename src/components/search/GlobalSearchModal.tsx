'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  X,
  Users,
  Swords,
  Newspaper,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';

interface SearchResults {
  teams: Array<{
    id: string;
    slug: string;
    name: string;
    acronym: string | null;
    logo_url: string | null;
    videogame: string;
    is_ukrainian: boolean;
  }>;
  matches: Array<{
    id: string;
    slug: string;
    videogame: string;
    status: string;
    league_name: string;
    team1_name: string;
    team1_logo: string | null;
    team1_score: number;
    team2_name: string;
    team2_logo: string | null;
    team2_score: number;
  }>;
  articles: Array<{
    id: string;
    slug: string;
    title: string;
    videogame: string;
    league_name: string | null;
  }>;
}

export function GlobalSearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults>({
    teams: [],
    matches: [],
    articles: [],
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ teams: [], matches: [], articles: [] });
    }
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ teams: [], matches: [], articles: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          const data = (await res.json()) as SearchResults;
          setResults(data);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const hasAnyResults =
    results.teams.length > 0 ||
    results.matches.length > 0 ||
    results.articles.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
      >
        <Search className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden lg:inline">{'\u041f\u043e\u0448\u0443\u043a \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u043c\u0430\u0442\u0447\u0456\u0432...'}</span>
        <span className="lg:hidden">{'\u041f\u043e\u0448\u0443\u043a'}</span>
        <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-zinc-950 border border-zinc-800 rounded text-zinc-500">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[#121215] border border-zinc-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800">
              <Search className="w-5 h-5 text-emerald-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={'\u0412\u0432\u0435\u0434\u0456\u0442\u044c \u043d\u0430\u0437\u0432\u0443 \u043a\u043e\u043c\u0430\u043d\u0434\u0438 (NAVI, Monte, B8), \u0442\u0443\u0440\u043d\u0456\u0440\u0443 \u0430\u0431\u043e \u043d\u043e\u0432\u0438\u043d\u0438...'}
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none"
              />
              {loading && (
                <Loader2 className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
              {query.trim().length < 2 ? (
                <div className="py-6 text-center space-y-3">
                  <p className="text-xs text-zinc-400">
                    {'\u041f\u043e\u043f\u0443\u043b\u044f\u0440\u043d\u0456 \u0437\u0430\u043f\u0438\u0442\u0438 \u0434\u043b\u044f \u0448\u0432\u0438\u0434\u043a\u043e\u0433\u043e \u043f\u0435\u0440\u0435\u0445\u043e\u0434\u0443:'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {['NAVI', 'Monte', 'B8', 'Passion UA', 'FNCS', 'Major'].map(
                      (tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setQuery(tag)}
                          className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-emerald-500/15 border border-zinc-800 hover:border-emerald-500/40 text-xs font-semibold text-zinc-300 hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : !loading && !hasAnyResults ? (
                <div className="py-10 text-center text-sm text-zinc-400">
                  {'\u041d\u0456\u0447\u043e\u0433\u043e \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e \u0437\u0430 \u0437\u0430\u043f\u0438\u0442\u043e\u043c'} «{query}»
                </div>
              ) : (
                <>
                  {results.teams.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
                        <Users className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{'\u041a\u043e\u043c\u0430\u043d\u0434\u0438 \u0442\u0430 \u0441\u043a\u043b\u0430\u0434\u0438'}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {results.teams.map((team) => (
                          <Link
                            key={team.id}
                            href={`/team/${team.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800/90 border border-zinc-800/80 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {team.logo_url ? (
                                <img
                                  src={team.logo_url}
                                  alt={team.name}
                                  className="w-7 h-7 object-contain shrink-0"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">
                                  {team.name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div className="truncate">
                                <div className="text-sm font-bold text-white truncate">
                                  {team.name}
                                </div>
                                <div className="text-[11px] text-zinc-400 uppercase">
                                  {team.videogame}
                                  {team.is_ukrainian ? ' • UA' : ''}
                                </div>
                              </div>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-zinc-500 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.matches.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
                        <Swords className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{'\u041c\u0430\u0442\u0447\u0456 \u0442\u0430 \u0442\u0443\u0440\u043d\u0456\u0440\u0438'}</span>
                      </div>
                      <div className="space-y-1.5">
                        {results.matches.map((m) => (
                          <Link
                            key={m.id}
                            href={`/match/${m.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800/90 border border-zinc-800/80 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-extrabold uppercase text-emerald-400 shrink-0">
                                {m.videogame}
                              </span>
                              <span className="text-sm font-bold text-white truncate">
                                {m.team1_name} vs {m.team2_name}
                              </span>
                            </div>
                            <span className="text-xs text-zinc-400 shrink-0">
                              {m.league_name}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.articles.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
                        <Newspaper className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{'\u041d\u043e\u0432\u0438\u043d\u0438 \u0442\u0430 \u0430\u043d\u0430\u043b\u0456\u0442\u0438\u043a\u0430'}</span>
                      </div>
                      <div className="space-y-1.5">
                        {results.articles.map((art) => (
                          <Link
                            key={art.id}
                            href={`/news/${art.slug}`}
                            onClick={() => setOpen(false)}
                            className="block p-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800/90 border border-zinc-800/80 transition-colors"
                          >
                            <div className="text-sm font-semibold text-zinc-100 line-clamp-1">
                              {art.title}
                            </div>
                            <div className="text-[11px] text-zinc-500 mt-0.5 uppercase">
                              {art.videogame}
                              {art.league_name ? ` • ${art.league_name}` : ''}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}