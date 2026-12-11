'use client';

import { useState, useMemo, useEffect } from 'react';
import { Radio, Calendar, CheckCircle2, SearchX } from 'lucide-react';
import { MatchRecord, VideogameType } from '@/types/database';
import { MatchCard } from './MatchCard';

interface MatchBoardProps {
  initialMatches: MatchRecord[];
  initialGame?: string;
  initialOnlyUa?: boolean;
}

type GameFilter = 'all' | VideogameType;

export function MatchBoard({
  initialMatches,
  initialGame,
  initialOnlyUa = false,
}: MatchBoardProps) {
  const normalizedInitialGame: GameFilter =
    initialGame === 'cs2' || initialGame === 'dota2' || initialGame === 'fortnite'
      ? initialGame
      : 'all';

  const [selectedGame, setSelectedGame] = useState<GameFilter>(normalizedInitialGame);
  const [onlyUkrainian, setOnlyUkrainian] = useState<boolean>(initialOnlyUa);

  useEffect(() => {
    setSelectedGame(
      initialGame === 'cs2' || initialGame === 'dota2' || initialGame === 'fortnite'
        ? initialGame
        : 'all'
    );
  }, [initialGame]);

  useEffect(() => {
    setOnlyUkrainian(Boolean(initialOnlyUa));
  }, [initialOnlyUa]);

  const { liveMatches, upcomingMatches, finishedMatches, uaMatchesCount } =
    useMemo(() => {
      const byGame = initialMatches.filter((m) =>
        selectedGame === 'all' ? true : m.videogame === selectedGame
      );

      const uaCount = byGame.filter((m) => m.has_ukrainian_team).length;

      const filtered = onlyUkrainian
        ? byGame.filter((m) => m.has_ukrainian_team)
        : byGame;

      const live = filtered
        .filter((m) => m.status === 'running')
        .sort(
          (a, b) =>
            new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
        );

      const upcoming = filtered
        .filter((m) => m.status === 'not_started')
        .sort(
          (a, b) =>
            new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
        );

      const finished = filtered
        .filter((m) => m.status === 'finished')
        .sort(
          (a, b) =>
            new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
        );

      return {
        liveMatches: live,
        upcomingMatches: upcoming,
        finishedMatches: finished,
        uaMatchesCount: uaCount,
      };
    }, [initialMatches, selectedGame, onlyUkrainian]);

  const totalVisible =
    liveMatches.length + upcomingMatches.length + finishedMatches.length;

  return (
    <div className="space-y-8">
      {/* Панель фильтров */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 sm:p-4 rounded-2xl bg-[#18181b] border border-zinc-800/90">
        {/* Переключатель игр: Всі / CS2 / Dota 2 / Fortnite */}
        <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSelectedGame('all')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              selectedGame === 'all'
                ? 'bg-emerald-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Всі ігри
          </button>
          <button
            type="button"
            onClick={() => setSelectedGame('cs2')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              selectedGame === 'cs2'
                ? 'bg-orange-500 text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-orange-400'
            }`}
          >
            CS2
          </button>
          <button
            type="button"
            onClick={() => setSelectedGame('dota2')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              selectedGame === 'dota2'
                ? 'bg-red-500 text-white shadow-sm'
                : 'text-zinc-400 hover:text-red-400'
            }`}
          >
            Dota 2
          </button>
          <button
            type="button"
            onClick={() => setSelectedGame('fortnite')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              selectedGame === 'fortnite'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'text-zinc-400 hover:text-purple-400'
            }`}
          >
            Fortnite
          </button>
        </div>

        {/* Быстрый фильтр: Українські команди */}
        <button
          type="button"
          onClick={() => setOnlyUkrainian((prev) => !prev)}
          className={`flex items-center justify-center sm:justify-start gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
            onlyUkrainian
              ? 'bg-gradient-to-r from-blue-600/30 to-yellow-500/25 border-yellow-400 text-yellow-200 shadow-[0_0_20px_-5px_rgba(250,204,21,0.35)]'
              : 'bg-zinc-900/90 border-zinc-700/80 text-zinc-200 hover:border-yellow-400/50 hover:text-white'
          }`}
        >
          <span className="text-base leading-none">🇺🇦</span>
          <span>Українські команди</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              onlyUkrainian
                ? 'bg-yellow-400 text-zinc-950'
                : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {uaMatchesCount}
          </span>
        </button>
      </div>

      {/* Если по фильтрам ничего не найдено */}
      {totalVisible === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-[#18181b]/60 p-12 text-center flex flex-col items-center">
          <SearchX className="w-12 h-12 text-zinc-600 mb-3" />
          <h3 className="text-lg font-bold text-zinc-200">
            Матчів за обраними фільтрами не знайдено
          </h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-md">
            Спробуйте скинути фільтр українських команд або обрати іншу дисципліну.
          </p>
          {onlyUkrainian && (
            <button
              type="button"
              onClick={() => setOnlyUkrainian(false)}
              className="mt-4 px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Показати всі матчі
            </button>
          )}
        </div>
      )}

      {/* Секция 1: LIVE матчи */}
      {liveMatches.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Radio className="w-5 h-5 text-emerald-400" />
              Прямий ефір (LIVE)
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {liveMatches.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {liveMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Секция 2: Ближайшие матчи */}
      {upcomingMatches.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-orange-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Найближчі матчі та турніри
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
              {upcomingMatches.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Секция 3: Последние результаты */}
      {finishedMatches.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-zinc-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Останні результати
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
              {finishedMatches.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {finishedMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
