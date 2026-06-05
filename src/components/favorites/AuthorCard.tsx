"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import type { Owner } from "@/types/github";

interface AuthorCardProps {
  owner: Owner;
  onRemove: (ownerId: number) => void;
}

export function AuthorCard({ owner, onRemove }: AuthorCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <a
        href={owner.html_url}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={owner.avatar_url}
          alt={`${owner.login} のアバター`}
          width={48}
          height={48}
          className="rounded-full border border-slate-100 hover:opacity-80 transition-opacity"
          unoptimized
        />
      </a>

      <div className="min-w-0 flex-1">
        <a
          href={owner.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
        >
          {owner.login}
        </a>
        <p className="text-xs text-slate-400">{owner.type}</p>
      </div>

      <button
        type="button"
        onClick={() => onRemove(owner.id)}
        aria-label="お気に入りから削除"
        className="rounded-full p-1.5 text-red-400 transition-colors hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-300"
      >
        <Heart className="h-4 w-4" fill="currentColor" strokeWidth={2} />
      </button>
    </div>
  );
}
