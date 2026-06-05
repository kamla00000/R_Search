"use client";

import type { Owner } from "@/types/github";
import { useAuthorFavorites } from "@/hooks/useAuthorFavorites";
import { HeartButton } from "./HeartButton";
import { cn } from "@/lib/utils";

interface AuthorFavoriteButtonProps {
  owner: Owner;
  className?: string;
  heartClassName?: string;
}

export function AuthorFavoriteButton({ owner, className, heartClassName = "h-4 w-4" }: AuthorFavoriteButtonProps) {
  const { isFavorite, toggle, isLoaded } = useAuthorFavorites();
  const favorited = isLoaded && isFavorite(owner.id);

  return (
    <HeartButton
      pressed={favorited}
      onToggle={() => toggle(owner)}
      ariaLabel={favorited ? "作者をお気に入りから削除" : "作者をお気に入りに追加"}
      heartClassName={heartClassName}
      className={cn("p-1.5", className)}
      alwaysFilled
      addMessage="作者をお気に入りに追加"
      removeMessage="作者をお気に入りから削除"
      toastAlign="left"
    />
  );
}
