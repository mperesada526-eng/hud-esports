'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'hud_favorite_teams_v1';
const SYNC_EVENT = 'hud-favorites-updated';

export interface FavoriteTeamItem {
  slug: string;
  name: string;
  logo?: string | null;
  videogame?: string;
}

export function useFavoriteTeams() {
  const [favorites, setFavorites] = useState<FavoriteTeamItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const readFromStorage = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setFavorites([]);
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setFavorites(parsed);
      }
    } catch {
      setFavorites([]);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    readFromStorage();
    const handleSync = () => readFromStorage();
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [readFromStorage]);

  const toggleFavorite = useCallback((team: FavoriteTeamItem) => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const current: FavoriteTeamItem[] = raw ? JSON.parse(raw) : [];
      const exists = current.some(
        (item) => item.name.toLowerCase() === team.name.toLowerCase()
      );
      const updated = exists
        ? current.filter(
            (item) => item.name.toLowerCase() !== team.name.toLowerCase()
          )
        : [team, ...current];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setFavorites(updated);
      window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
    }
  }, []);

  const isFavorite = useCallback(
    (teamName: string) => {
      return favorites.some(
        (item) => item.name.toLowerCase() === teamName.toLowerCase()
      );
    },
    [favorites]
  );

  return { favorites, isLoaded, toggleFavorite, isFavorite };
}