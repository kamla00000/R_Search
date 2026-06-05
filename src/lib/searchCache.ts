import type { Repository } from "@/types/github";

export interface SearchCacheEntry {
  paramsKey: string;
  repos: Repository[];
  page: number;
  hasMore: boolean;
  totalCount: number | null;
  scrollY: number;
}

const SCROLL_KEY = "search:scrollY";

let cache: SearchCacheEntry | null = null;
let frozen = false; // ナビゲーション中のスクロール上書きを防ぐフラグ

export const searchCache = {
  get: (): SearchCacheEntry | null => cache,
  set: (entry: SearchCacheEntry) => { cache = entry; },
  clear: () => {
    cache = null;
    frozen = false;
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(SCROLL_KEY);
  },
  // 検索ページ離脱時に freeze → ScrollToTop の scrollTo(0) がリスナーで拾われても上書きしない
  freeze: () => { frozen = true; },
  unfreeze: () => { frozen = false; },
  setScrollY: (y: number) => {
    if (frozen) return;
    if (cache) cache.scrollY = y;
    if (typeof sessionStorage !== "undefined") sessionStorage.setItem(SCROLL_KEY, String(y));
  },
  getScrollY: (): number => {
    if (cache?.scrollY) return cache.scrollY;
    if (typeof sessionStorage !== "undefined") {
      return Number(sessionStorage.getItem(SCROLL_KEY) ?? "0");
    }
    return 0;
  },
};
