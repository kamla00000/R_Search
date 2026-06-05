"use client";

import type { Repository } from "@/types/github";
import { useFavorites } from "@/hooks/useFavorites";
import { HeartButton } from "./HeartButton";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  repo: Repository;
  className?: string;
  heartClassName?: string;
}

export function FavoriteButton({ repo, className, heartClassName }: FavoriteButtonProps) {
  const { isFavorite, toggle, isLoaded } = useFavorites();
  const favorited = isLoaded && isFavorite(repo.id);

  return (
    <HeartButton
      pressed={favorited}
      onToggle={() => toggle(repo)}
      ariaLabel={favorited ? "お気に入りから削除" : "お気に入りに追加"}
      heartClassName={cn("h-4 w-4", heartClassName)}
      className={cn("p-1.5", className)}
      addMessage={"リポジトリを\nお気に入りに追加"}
      removeMessage={"リポジトリを\nお気に入りから削除"}
      toastAlign="right"
    />
  );
}
