"use client";

import { useState, useEffect, useCallback } from "react";
import type { Repository } from "@/types/github";
import { getFavorites, addFavorite, removeFavorite } from "@/lib/favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<Repository[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setFavorites(getFavorites());
    setIsLoaded(true);
  }, []);

  const toggle = useCallback((repo: Repository) => {
    const isCurrent = favorites.some((r) => r.id === repo.id);
    const next = isCurrent ? removeFavorite(repo.id) : addFavorite(repo);
    setFavorites(next);
  }, [favorites]);

  const isFavorite = useCallback(
    (repoId: number) => favorites.some((r) => r.id === repoId),
    [favorites]
  );

  return { favorites, isLoaded, toggle, isFavorite };
}
