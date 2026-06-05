"use client";

import { useState } from "react";
import { Heart, Star, GitFork, CircleDot, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { RepoCard } from "@/components/search/RepoCard";
import { AuthorCard } from "@/components/favorites/AuthorCard";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuthorFavorites } from "@/hooks/useAuthorFavorites";
import { cn, formatNumber } from "@/lib/utils";
import type { Owner, Repository } from "@/types/github";

type Tab = "repos" | "authors";

export default function FavoritesPage() {
  const [tab, setTab] = useState<Tab>("repos");
  const { favorites: repos, isLoaded: reposLoaded, toggle: toggleAuthorFav } = useFavorites();
  const { favorites: authors, isLoaded: authorsLoaded, toggle: toggleAuthor } = useAuthorFavorites();

  const isLoaded = reposLoaded && authorsLoaded;

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="-mt-6">
      {/* タブ（sticky）：外枠全幅・中身は max-w-4xl 中央配置 */}
      <div className="sticky top-12 z-20 -mx-1.5 bg-[#f8fafc]/90 px-1.5 md:top-16 md:-mx-6 md:px-6">
      <div className="mx-auto max-w-4xl wide:max-w-6xl flex border-b border-slate-200">
        {(["repos", "authors"] as Tab[]).map((t) => {
          const isActive = tab === t;
          const label = t === "repos" ? "リポジトリ" : "作者";
          const count = t === "repos" ? repos.length : authors.length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors md:gap-2.5 md:px-6 md:py-4 md:text-base",
                isActive
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              )}
            >
              {label}
              <span className={cn(
                "rounded-full px-2 py-0.5 text-xs font-bold",
                isActive ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
              )}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
      </div>

      {/* コンテンツ */}
      <div className="mx-auto max-w-4xl wide:max-w-6xl mt-2 md:mt-6">
      {/* リポジトリタブ */}
      {tab === "repos" && (
        repos.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-16 w-16 text-slate-200" />}
            title="お気に入りリポジトリがありません"
            description="検索結果のカードにある ♡ をクリックして追加してください"
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 wide:grid-cols-3">
            {repos.map((repo) => (
              <li key={repo.id}>
                <RepoCard repo={repo} />
              </li>
            ))}
          </ul>
        )
      )}

      {/* 作者タブ */}
      {tab === "authors" && (
        authors.length === 0 ? (
          <EmptyState
            icon={<Users className="h-16 w-16 text-slate-200" />}
            title="お気に入り作者がありません"
            description="リポジトリカードのアバター横にある ♡ をクリックして追加してください"
          />
        ) : (
          <ul className="space-y-4">
            {authors.map((owner) => {
              const favRepos = repos.filter((r) => r.owner.id === owner.id);
              return (
                <li key={owner.id}>
                  <AuthorSection
                    owner={owner}
                    favRepos={favRepos}
                    onRemoveAuthor={(id) => toggleAuthor(authors.find((o) => o.id === id)!)}
                  />
                </li>
              );
            })}
          </ul>
        )
      )}
      </div>
    </div>
  );
}

function AuthorSection({
  owner,
  favRepos,
  onRemoveAuthor,
}: {
  owner: Owner;
  favRepos: Repository[];
  onRemoveAuthor: (id: number) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* 作者ヘッダー */}
      <div className="flex items-center gap-4 px-5 py-4 border-b border-slate-100">
        <a
          href={owner.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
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
        <div className="flex-1 min-w-0">
          <a
            href={owner.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900 hover:text-blue-600 transition-colors"
          >
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            {owner.login}
          </a>
          <p className="text-xs text-slate-400">{owner.type}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemoveAuthor(owner.id)}
          aria-label="作者をお気に入りから削除"
          className="rounded-full p-1.5 text-red-400 hover:text-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-300"
        >
          <Heart className="h-4 w-4" fill="currentColor" />
        </button>
      </div>

      {/* お気に入りリポジトリ一覧 */}
      {favRepos.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {favRepos.map((repo) => (
            <li key={repo.id}>
              <Link
                href={`/repo/${repo.owner.login}/${repo.name}`}
                className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm font-medium text-slate-800 hover:text-blue-600 truncate">
                  {repo.name}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
                  {repo.language && (
                    <span className="text-slate-500">{repo.language}</span>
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
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-3 text-xs text-slate-400">
          この作者のお気に入りリポジトリはありません
        </p>
      )}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      {icon}
      <h3 className="mt-4 mb-2 text-lg font-semibold text-slate-700">{title}</h3>
      <p className="text-sm text-slate-400">{description}</p>
    </div>
  );
}
