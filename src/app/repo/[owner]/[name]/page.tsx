import { notFound, notFound as _notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  Star,
  Eye,
  GitFork,
  CircleDot,
  ExternalLink,
  Code,
} from "lucide-react";
import { getRepository, getOwnerRepos, GitHubApiError } from "@/lib/github";
import { formatNumber } from "@/lib/utils";
import { FavoriteButton } from "@/components/search/FavoriteButton";
import { AuthorFavoriteButton } from "@/components/search/AuthorFavoriteButton";
import { BackToSearchLink } from "@/components/repo/BackToSearchLink";
import { ScrollToTop } from "@/components/repo/ScrollToTop";
import type { Repository } from "@/types/github";

type Props = {
  params: Promise<{ owner: string; name: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { owner, name } = await params;
  return {
    title: `${owner}/${name} — RepositorySearch`,
  };
}

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
}

function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 text-center shadow-sm md:gap-2 md:p-6">
      <div className="text-slate-500">{icon}</div>
      <p className="text-base font-bold text-slate-900 md:text-2xl">{formatNumber(value)}</p>
      <p className="text-[10px] font-medium text-slate-500 md:text-xs">{label}</p>
    </div>
  );
}

async function OwnerRepos({
  login,
  ownerType,
  avatarUrl,
  currentRepoName,
}: {
  login: string;
  ownerType: string;
  avatarUrl: string;
  currentRepoName: string;
}) {
  const repos = await getOwnerRepos(login, ownerType);
  const filtered = repos.filter((r) => r.name !== currentRepoName);

  if (filtered.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Image
            src={avatarUrl}
            alt={`${login} のアバター`}
            width={20}
            height={20}
            className="rounded-full border border-slate-100"
            unoptimized
          />
          {login} の公開リポジトリ
        </h2>
      </div>
      <ul className="divide-y divide-slate-100">
        {filtered.map((r) => (
          <li key={r.id}>
            <Link
              href={`/repo/${r.owner.login}/${r.name}`}
              className="flex items-center justify-between gap-4 px-6 py-3 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800 hover:text-blue-600">
                  {r.name}
                </p>
                {r.description && (
                  <p className="truncate text-xs text-slate-400 mt-0.5">
                    {r.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
                {r.language && (
                  <span className="flex items-center gap-1 text-slate-500">
                    <Code className="h-3 w-3" />
                    {r.language}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-amber-400" fill="currentColor" />
                  {formatNumber(r.stargazers_count)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3 text-sky-500" />
                  {formatNumber(r.watchers_count)}
                </span>
                <span className="flex items-center gap-1">
                  <GitFork className="h-3 w-3 text-violet-500" />
                  {formatNumber(r.forks_count)}
                </span>
                <span className="flex items-center gap-1">
                  <CircleDot className="h-3 w-3 text-emerald-500" />
                  {formatNumber(r.open_issues_count)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OwnerReposSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
      </div>
      <ul className="divide-y divide-slate-100">
        {Array.from({ length: 5 }).map((_, i) => (
          <li key={i} className="flex items-center justify-between px-6 py-3 gap-4">
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-48 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-64 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="flex gap-3">
              <div className="h-3 w-10 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-10 animate-pulse rounded bg-slate-100" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function RepoDetailPage({ params }: Props) {
  const { owner, name } = await params;

  let repo;
  try {
    repo = await getRepository(owner, name);
  } catch (err) {
    if (err instanceof GitHubApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  const updatedAt = new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(repo.updated_at));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ScrollToTop />
      <BackToSearchLink />

      <div className="relative rounded-2xl border border-slate-200 bg-white px-3 pb-12 pt-3 shadow-sm md:p-6">
        <FavoriteButton repo={repo} className="absolute right-3 top-3 h-11 w-11 md:right-4 md:top-4 md:h-9 md:w-9 lg:h-14 lg:w-14" heartClassName="lg:h-7 lg:w-7" />
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:bottom-4 md:right-4 md:gap-2 md:px-4 md:py-2 md:text-sm"
        >
          GitHubで開く
          <ExternalLink className="h-3 w-3 md:h-3.5 md:w-3.5" />
        </a>
        <div className="space-y-3">
          <div className="flex flex-row items-start gap-3 md:gap-6">
            <div className="relative shrink-0 self-start">
              <Image
                src={repo.owner.avatar_url}
                alt={`${repo.owner.login} のアバター`}
                width={80}
                height={80}
                className="rounded-full border-2 border-slate-100 h-10 w-10 md:h-20 md:w-20"
                unoptimized
              />
              <AuthorFavoriteButton
                owner={repo.owner}
                heartClassName="h-4 w-4 md:h-6 md:w-6"
                className="absolute -bottom-1 -right-1 p-1 md:-bottom-2 md:-right-2 md:p-2"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm text-slate-500">{repo.owner.login}</p>
              <h1 className="text-lg font-bold text-slate-900 md:text-2xl">{repo.name}</h1>
            </div>
          </div>

          {repo.description && (
            <p className="text-sm text-slate-600">{repo.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
            {repo.language && (
              <span className="flex items-center gap-1.5">
                <Code className="h-4 w-4" />
                <span className="font-medium text-slate-700">{repo.language}</span>
              </span>
            )}
            <span>最終更新: {updatedAt}</span>
            <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs">
              {repo.visibility}
            </span>
          </div>

          {repo.topics.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {repo.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 md:gap-3">
        <StatCard
          label="Star数"
          value={repo.stargazers_count}
          icon={<Star className="h-4 w-4 text-amber-400 md:h-5 md:w-5" fill="currentColor" />}
        />
        <StatCard
          label="Watcher数"
          value={repo.watchers_count}
          icon={<Eye className="h-4 w-4 text-sky-500 md:h-5 md:w-5" />}
        />
        <StatCard
          label="Fork数"
          value={repo.forks_count}
          icon={<GitFork className="h-4 w-4 text-violet-500 md:h-5 md:w-5" />}
        />
        <StatCard
          label="Issue数"
          value={repo.open_issues_count}
          icon={<CircleDot className="h-4 w-4 text-emerald-500 md:h-5 md:w-5" />}
        />
      </div>

      <Suspense fallback={<OwnerReposSkeleton />}>
        <OwnerRepos
          login={repo.owner.login}
          ownerType={repo.owner.type}
          avatarUrl={repo.owner.avatar_url}
          currentRepoName={repo.name}
        />
      </Suspense>
    </div>
  );
}
