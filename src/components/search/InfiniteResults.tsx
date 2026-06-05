"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { Search, AlertCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import { RepoCard } from "./RepoCard";
import type { Repository, SearchResponse } from "@/types/github";
import { useSearchState } from "@/contexts/SearchStateContext";
import { searchCache } from "@/lib/searchCache";

const PER_PAGE = 50;
const MAX_RESULTS = 1000;

export function InfiniteResults() {
  const searchParams = useSearchParams();
  const q      = searchParams.get("q")      ?? "";
  const target = searchParams.get("target") ?? "repo";
  const lang   = searchParams.get("lang")   ?? "";
  const sort   = searchParams.get("sort")   ?? "";
  const order  = searchParams.get("order")  ?? "desc";
  const op     = searchParams.get("op")     ?? "or";

  const paramsKey = `${q}|${target}|${lang}|${sort}|${order}|${op}`;

  // マウント時にキャッシュと照合（useState lazy initializer は初回マウント時のみ実行）
  const cachedEntry = searchCache.get();
  const cachedMatch = cachedEntry?.paramsKey === paramsKey ? cachedEntry : null;

  const [repos, setRepos] = useState<Repository[]>(() => cachedMatch?.repos ?? []);
  const [page,  setPage]  = useState<number>       (() => cachedMatch?.page  ?? 0);
  const [hasMore,   setHasMore]   = useState<boolean>(() => cachedMatch?.hasMore  ?? false);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const { setTotalCount } = useSearchState();
  const fetchingRef   = useRef(false);
  const sentinelRef   = useRef<HTMLDivElement>(null);

  // キャッシュヒット時はメモリ or sessionStorage からスクロール位置を取得
  const scrollToRestore = cachedMatch ? searchCache.getScrollY() : null;
  console.log("[mount]", { hit: !!cachedMatch, scrollToRestore });
  const pendingScrollRef = useRef<number | null>(scrollToRestore);

  const fetchPage = useCallback(
    async (pageNum: number, reset: boolean) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const sp = new URLSearchParams({
          q, target, lang, sort, order, op,
          page: String(pageNum),
          per_page: String(PER_PAGE),
        });
        const res = await fetch(`/api/search?${sp}`);

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          if (res.status === 403) throw new Error("GitHub API のレート制限に達しました。しばらく待ってから再試行してください。");
          throw new Error(body.error ?? `エラー: ${res.status}`);
        }

        const data: SearchResponse = await res.json();
        const items = data.items ?? [];
        const count = data.total_count ?? 0;

        setRepos((prev) => {
          // ページをまたいだ重複を除去（OR検索で同一リポジトリが複数ページに出現する場合がある）
          const seen = new Set(prev.map((r) => r.id));
          const deduped = reset ? items : [...prev, ...items.filter((r) => !seen.has(r.id))];
          const next = deduped;
          const hasMoreNext = next.length < Math.min(count, MAX_RESULTS) && items.length > 0;
          setHasMore(hasMoreNext);
          // メモリキャッシュを更新
          searchCache.set({
            paramsKey,
            repos: next,
            page: pageNum,
            hasMore: hasMoreNext,
            totalCount: count,
            scrollY: searchCache.get()?.scrollY ?? 0,
          });
          return next;
        });
        setTotalCount(count);
        setPage(pageNum);
      } catch (err) {
        setError(err instanceof Error ? err.message : "予期しないエラーが発生しました。");
      } finally {
        setIsLoading(false);
        fetchingRef.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramsKey]
  );

  // マウント時に freeze を解除、アンマウント時（ページ離脱）に現在位置を確定して凍結
  useEffect(() => {
    searchCache.unfreeze();
    return () => {
      searchCache.setScrollY(Math.round(window.scrollY));
      searchCache.freeze();
    };
  }, []);

  // スクロール位置をキャッシュに逐次保存
  useEffect(() => {
    if (!q) return;
    const onScroll = () => searchCache.setScrollY(Math.round(window.scrollY));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [q]);

  // repos 確定後、描画前にスクロール位置を復元
  useLayoutEffect(() => {
    console.log("[layout]", { pending: pendingScrollRef.current, reposLen: repos.length });
    if (pendingScrollRef.current !== null && repos.length > 0) {
      const y = pendingScrollRef.current;
      pendingScrollRef.current = null;
      window.scrollTo({ top: y, behavior: "instant" });
      console.log("[scrollTo]", y);
    }
  }, [repos]);

  // 検索条件変化時：キャッシュが一致すればスキップ（冪等）、それ以外は新規フェッチ
  useEffect(() => {
    const c = searchCache.get();
    if (c && c.paramsKey === paramsKey) {
      setTotalCount(c.totalCount);
      return;
    }
    setRepos([]);
    setPage(0);
    setHasMore(false);
    setError(null);
    setTotalCount(null);
    if (q) fetchPage(1, true);
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Intersection Observer で次ページ読み込み
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !fetchingRef.current) {
          fetchPage(page + 1, false);
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, page, fetchPage]);

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Image src="/icon.webp" alt="" width={64} height={64} className="mb-4 rounded-xl" unoptimized />
        <h2 className="mb-2 text-lg font-semibold text-slate-700">GitHubリポジトリを検索</h2>
        <p className="text-sm text-slate-400">キーワードを入力して検索してください</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="mb-4 h-12 w-12 text-red-400" />
          <p className="text-slate-600">{error}</p>
        </div>
      )}

      {!isLoading && !error && repos.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Search className="mb-4 h-12 w-12 text-slate-300" />
          <p className="text-slate-500">「{q}」に一致するリポジトリが見つかりませんでした。</p>
        </div>
      )}

      {repos.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 wide:grid-cols-3">
          {repos.map((repo) => (
            <li key={repo.id}>
              <RepoCard repo={repo} />
            </li>
          ))}
        </ul>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-3 py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-sm text-slate-400">読み込み中...</p>
        </div>
      )}

      <div ref={sentinelRef} className="h-1" />

      {!hasMore && !isLoading && repos.length > 0 && (
        <p className="py-4 text-center text-xs text-slate-400">
          すべての結果を表示しました
        </p>
      )}
    </div>
  );
}
