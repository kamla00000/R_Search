import type { Owner } from "@/types/github";

export const AUTHOR_FAVORITES_KEY = "repository-search:favorites:authors";

export function getAuthorFavorites(): Owner[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(AUTHOR_FAVORITES_KEY);
    return stored ? (JSON.parse(stored) as Owner[]) : [];
  } catch {
    return [];
  }
}

export function saveAuthorFavorites(favorites: Owner[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTHOR_FAVORITES_KEY, JSON.stringify(favorites));
}

export function addAuthorFavorite(owner: Owner): Owner[] {
  const current = getAuthorFavorites();
  if (current.some((o) => o.id === owner.id)) return current;
  const next = [...current, owner];
  saveAuthorFavorites(next);
  return next;
}

export function removeAuthorFavorite(ownerId: number): Owner[] {
  const next = getAuthorFavorites().filter((o) => o.id !== ownerId);
  saveAuthorFavorites(next);
  return next;
}

export function isAuthorFavorited(ownerId: number): boolean {
  return getAuthorFavorites().some((o) => o.id === ownerId);
}
