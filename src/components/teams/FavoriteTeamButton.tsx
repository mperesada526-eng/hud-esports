'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';

interface FavoriteTeamButtonProps {
  teamName: string;
}

const STORAGE_KEY = 'hud_favorite_teams';

export function FavoriteTeamButton({ teamName }: FavoriteTeamButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        setIsFavorite(saved.includes(teamName));
      }
    } catch {
      // ignore
    }
  }, [teamName]);

  const toggleFavorite = () => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const next = saved.includes(teamName)
        ? saved.filter((t) => t !== teamName)
        : [...saved, teamName];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setIsFavorite(next.includes(teamName));
      window.dispatchEvent(new Event('hud_favorites_updated'));
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shrink-0 ${
        isFavorite
          ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
          : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
      }`}
    >
      <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : 'text-zinc-400'}`} />
      <span>{isFavorite ? 'Ви стежите за командою' : 'Стежити за командою'}</span>
    </button>
  );
}