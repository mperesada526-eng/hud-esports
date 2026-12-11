import Link from 'next/link';
import { Tv, Trophy, Flame } from 'lucide-react';
import { MatchRecord } from '@/types/database';
import { formatKyivDayLabel, formatKyivTime } from '@/lib/utils/date';
import { TeamLogo } from '@/components/ui/TeamLogo';

interface MatchCardProps {
  match: MatchRecord;
}

export function MatchCard({ match }: MatchCardProps) {
  const isLive = match.status === 'running';
  const isFinished = match.status === 'finished';
  const isCs2 = match.videogame === 'cs2';
  const isFortnite = match.videogame === 'fortnite';

  const hasUkrainianStream = match.streams?.some((s) => s.language === 'uk');
  const hasAnyStream = (match.streams?.length || 0) > 0;

  const team1Won =
    isFinished &&
    (match.winner_pandascore_id
      ? match.winner_pandascore_id === match.team1_pandascore_id
      : match.team1_score > match.team2_score);

  const team2Won =
    isFinished &&
    (match.winner_pandascore_id
      ? match.winner_pandascore_id === match.team2_pandascore_id
      : match.team2_score > match.team1_score);

  return (
    <Link
      href={`/match/${match.slug}`}
      className={`group block rounded-xl border transition-all duration-200 p-3.5 sm:p-4 ${
        isLive
          ? 'bg-zinc-900/90 border-emerald-500/50 shadow-[0_0_20px_-5px_rgba(16,185,129,0.25)] hover:border-emerald-400'
          : match.has_ukrainian_team
          ? 'bg-[#18181b] border-amber-500/30 hover:border-amber-400/70 hover:bg-zinc-900'
          : 'bg-[#18181b] border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-900/80'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        {/* Левая колонка: Время, статус и бейдж игры */}
        <div className="flex items-center justify-between sm:justify-start sm:w-44 shrink-0 gap-2.5">
          <div className="flex items-center gap-2">
            {/* Бейдж дисциплины */}
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                isCs2
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : isFortnite
                  ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}
            >
              {isCs2 ? 'CS2' : isFortnite ? 'Fortnite' : 'Dota 2'}
            </span>

            {/* Статус или время по Киеву */}
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                LIVE
              </span>
            ) : (
              <div className="flex flex-col">
                <span className="text-sm font-bold text-zinc-100 leading-tight">
                  {formatKyivTime(match.scheduled_at)}
                </span>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  {formatKyivDayLabel(match.scheduled_at)}
                </span>
              </div>
            )}
          </div>

          {/* Формат BO1/BO3/BO5 на мобильных */}
          <div className="flex items-center gap-1.5 sm:hidden">
            {match.has_ukrainian_team && (
              <span
                title="Українська команда або гравці у матчі"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/15 border border-yellow-400/30 text-[10px] font-semibold text-yellow-300"
              >
                🇺🇦 UA
              </span>
            )}
            <span className="text-[11px] font-medium text-zinc-500 bg-zinc-800/80 px-1.5 py-0.5 rounded">
              {isFortnite ? 'FNCS' : `BO${match.number_of_games}`}
            </span>
          </div>
        </div>

        {/* Центральная колонка: Команды и счет */}
        <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 min-w-0">
          {/* Команда 1 */}
          <div className="flex items-center justify-end gap-2.5 min-w-0">
            <span
              className={`text-sm sm:text-base font-semibold truncate text-right transition-colors ${
                team1Won
                  ? 'text-emerald-400'
                  : isFinished && team2Won
                  ? 'text-zinc-400'
                  : 'text-zinc-100 group-hover:text-white'
              }`}
            >
              {match.team1_name}
            </span>
            <TeamLogo
              src={match.team1_logo}
              alt={match.team1_name}
              size={32}
            />
          </div>

          {/* Счет или VS */}
          <div className="flex flex-col items-center justify-center px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-zinc-800/80 min-w-[68px]">
            {isFortnite ? (
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                FNCS
              </span>
            ) : isLive || isFinished ? (
              <div className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold tracking-tight">
                <span
                  className={
                    team1Won
                      ? 'text-emerald-400'
                      : isLive
                      ? 'text-white'
                      : 'text-zinc-400'
                  }
                >
                  {match.team1_score}
                </span>
                <span className="text-zinc-600">:</span>
                <span
                  className={
                    team2Won
                      ? 'text-emerald-400'
                      : isLive
                      ? 'text-white'
                      : 'text-zinc-400'
                  }
                >
                  {match.team2_score}
                </span>
              </div>
            ) : (
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                VS
              </span>
            )}
            <span className="hidden sm:block text-[10px] text-zinc-500 font-medium leading-none mt-0.5">
              {isFortnite ? 'Battle Royale' : `BO${match.number_of_games}`}
            </span>
          </div>

          {/* Команда 2 */}
          <div className="flex items-center justify-start gap-2.5 min-w-0">
            <TeamLogo
              src={match.team2_logo}
              alt={match.team2_name}
              size={32}
            />
            <span
              className={`text-sm sm:text-base font-semibold truncate text-left transition-colors ${
                team2Won
                  ? 'text-emerald-400'
                  : isFinished && team1Won
                  ? 'text-zinc-400'
                  : 'text-zinc-100 group-hover:text-white'
              }`}
            >
              {match.team2_name}
            </span>
          </div>
        </div>

        {/* Правая колонка: Турнир, UA-метка и индикатор стрима */}
        <div className="flex items-center justify-between sm:justify-end sm:w-56 shrink-0 gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800/60">
          <div className="flex items-center gap-1.5 min-w-0">
            <Trophy className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <span className="text-xs text-zinc-400 truncate">
              {match.league_name}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {match.has_ukrainian_team && (
              <span
                title="Українська команда або гравці"
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gradient-to-r from-blue-500/20 to-yellow-500/20 border border-yellow-400/30 text-[11px] font-semibold text-yellow-200"
              >
                🇺🇦 UA
              </span>
            )}

            {hasUkrainianStream ? (
              <span
                title="Є українська трансляція"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium"
              >
                <Flame className="w-3 h-3" />
                UA стрім
              </span>
            ) : hasAnyStream ? (
              <span
                title="Доступна онлайн-трансляція"
                className="p-1.5 rounded-md bg-zinc-800/80 text-zinc-300 group-hover:text-emerald-400 transition-colors"
              >
                <Tv className="w-3.5 h-3.5" />
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
