"use client";

import { useState, useEffect, useCallback } from "react";
import type { Owner } from "@/types/github";
import {
  getAuthorFavorites,
  addAuthorFavorite,
  removeAuthorFavorite,
} from "@/lib/authorFavorites";

export function useAuthorFavorites() {
  const [favorites, setFavorites] = useState<Owner[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setFavorites(getAuthorFavorites());
    setIsLoaded(true);
  }, []);

  const toggle = useCallback(
    (owner: Owner) => {
      const isCurrent = favorites.some((o) => o.id === owner.id);
      const next = isCurrent
        ? removeAuthorFavorite(owner.id)
        : addAuthorFavorite(owner);
      setFavorites(next);
    },
    [favorites]
  );

  const isFavorite = useCallback(
    (ownerId: number) => favorites.some((o) => o.id === ownerId),
    [favorites]
  );

  return { favorites, isLoaded, toggle, isFavorite };
}
