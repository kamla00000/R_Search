import type { Repository } from "@/types/github";

export const FAVORITES_KEY = "repository-search:favorites";

export function getFavorites(): Repository[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? (JSON.parse(stored) as Repository[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: Repository[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function addFavorite(repo: Repository): Repository[] {
  const current = getFavorites();
  if (current.some((r) => r.id === repo.id)) return current;
  const next = [...current, repo];
  saveFavorites(next);
  return next;
}

export function removeFavorite(repoId: number): Repository[] {
  const next = getFavorites().filter((r) => r.id !== repoId);
  saveFavorites(next);
  return next;
}

export function isFavorited(repoId: number): boolean {
  return getFavorites().some((r) => r.id === repoId);
}
