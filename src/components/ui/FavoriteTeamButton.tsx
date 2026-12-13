'use client';

import { Star } from 'lucide-react';
import { useFavoriteTeams, FavoriteTeamItem } from '@/lib/hooks/useFavoriteTeams';

interface FavoriteTeamButtonProps {
  team: FavoriteTeamItem;
  compact?: boolean;
}

export function FavoriteTeamButton({ team, compact = false }: FavoriteTeamButtonProps) {
  const { isFavorite, toggleFavorite, isLoaded } = useFavoriteTeams();
  const active = isLoaded && isFavorite(team.name);

  if (compact) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(team);
        }}
        title={active ? `\u041f\u0440\u0438\u0431\u0440\u0430\u0442\u0438 ${team.name} \u0437 \u043e\u0431\u0440\u0430\u043d\u043e\u0433\u043e` : `\u0414\u043e\u0434\u0430\u0442\u0438 ${team.name} \u0432 \u043e\u0431\u0440\u0430\u043d\u0435`}
        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
          active
            ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
            : 'bg-zinc-900/80 border-zinc-800 text-zinc-500 hover:text-amber-400 hover:border-zinc-700'
        }`}
      >
        <Star className={`w-3.5 h-3.5 ${active ? 'fill-amber-400' : ''}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(team)}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
        active
          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
          : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
      }`}
    >
      <Star className={`w-4 h-4 ${active ? 'fill-amber-400 text-amber-400' : 'text-zinc-400'}`} />
      <span>{active ? '\u0412 \u043e\u0431\u0440\u0430\u043d\u043e\u043c\u0443' : '\u0421\u0442\u0435\u0436\u0438\u0442\u0438 \u0437\u0430 \u043a\u043e\u043c\u0430\u043d\u0434\u043e\u044e'}</span>
    </button>
  );
}