"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Star, GitFork, CircleDot, Code } from "lucide-react";
import { searchCache } from "@/lib/searchCache";
import { formatNumber } from "@/lib/utils";
import { FavoriteButton } from "./FavoriteButton";
import { AuthorFavoriteButton } from "./AuthorFavoriteButton";
import type { Repository } from "@/types/github";

export const DETAIL_SOURCE_KEY = "repository-search:detail-source";


interface RepoCardProps {
  repo: Repository;
}

export function RepoCard({ repo }: RepoCardProps) {
  const pathname = usePathname();
  const detailHref = `/repo/${repo.owner.login}/${repo.name}`;

  function handleClick() {
    const source = pathname.startsWith("/favorites") ? "favorites" : "search";
    sessionStorage.setItem(DETAIL_SOURCE_KEY, source);
    if (source === "search") {
      const y = Math.round(window.scrollY);
      console.log("[click] scrollY=", y);
      searchCache.setScrollY(y);
      searchCache.freeze(); // ナビゲーション中の scroll→0 イベントによる上書きを防ぐ
    }
  }

  return (
    <Link
      href={detailHref}
      onClick={handleClick}
      className="group relative flex h-full items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-blue-300 hover:shadow-md"
    >
      <div className="relative shrink-0">
        <Image
          src={repo.owner.avatar_url}
          alt={`${repo.owner.login} のアバター`}
          width={40}
          height={40}
          className="rounded-full border border-slate-100"
          unoptimized
        />
        <AuthorFavoriteButton
          owner={repo.owner}
          className="absolute -bottom-2 -right-2"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{repo.owner.login}</p>
            <h2 className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">
              {repo.name}
            </h2>
          </div>
          <FavoriteButton repo={repo} className="shrink-0" />
        </div>

        {repo.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {repo.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {repo.language && (
            <span className="flex items-center gap-1">
              <Code className="h-3 w-3 text-slate-400" />
              {repo.language}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Star className="h-3 w-3 text-amber-400" fill="currentColor" />
            {formatNumber(repo.stargazers_count)}
          </span>
          <span className="flex items-center gap-1">
            <GitFork className="h-3 w-3 text-violet-500" />
            {formatNumber(repo.forks_count)}
          </span>
          <span className="flex items-center gap-1">
            <CircleDot className="h-3 w-3 text-emerald-500" />
            {formatNumber(repo.open_issues_count)}
          </span>
        </div>
      </div>
    </Link>
  );
}
