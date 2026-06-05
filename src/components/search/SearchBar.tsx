"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useTransition, useEffect, useState } from "react";
import { searchCache } from "@/lib/searchCache";
import { Search, Loader2, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export const LAST_SEARCH_KEY = "repository-search:last-search";
const HISTORY_KEY = "repository-search:history";
const MAX_HISTORY = 10;

function loadHistory(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function persistHistory(next: string[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
}

interface SearchBarProps {
  defaultValue?: string;
  className?: string;
}

export function SearchBar({ defaultValue = "", className }: SearchBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const op = searchParams.get("op") ?? "or";

  const [value, setValue] = useState(defaultValue);
  const [history, setHistory] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      sessionStorage.setItem(LAST_SEARCH_KEY, `/search?${searchParams.toString()}`);
    }
  }, [searchParams]);

  // ドロップダウン外クリックで閉じる
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

const suggestions = history.filter(h =>
    value === "" || h.toLowerCase().includes(value.toLowerCase())
  );

  function addHistory(query: string) {
    const next = [query, ...history.filter(h => h !== query)].slice(0, MAX_HISTORY);
    setHistory(next);
    persistHistory(next);
  }

  function deleteHistory(query: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = history.filter(h => h !== query);
    setHistory(next);
    persistHistory(next);
  }

  function doSearch(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    searchCache.clear();
    const params = new URLSearchParams(searchParams.toString());
    params.set("q", trimmed);
    params.set("page", "1");
    addHistory(trimmed);
    setOpen(false);
    startTransition(() => router.push(`/search?${params.toString()}`));
  }

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    doSearch(value);
  }

  function handleSelect(suggestion: string) {
    setValue(suggestion);
    doSearch(suggestion);
  }

  function handleToggleOp() {
    const next = op === "and" ? "or" : "and";
    const params = new URLSearchParams(searchParams.toString());
    if (next === "or") params.delete("op"); else params.set("op", next);
    params.delete("page");
    startTransition(() => router.push(`/search?${params.toString()}`));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-1.5 md:flex-row md:gap-2", className)}
      role="search"
    >
      <div className="flex flex-1 gap-2">
        <button
          type="button"
          onClick={handleToggleOp}
          title={op === "and" ? "AND検索中（クリックでOR検索に切替）" : "OR検索中（クリックでAND検索に切替）"}
          className="flex flex-col items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-500 transition-colors hover:bg-slate-50 leading-tight cursor-pointer"
        >
          <span className="text-xs">キーワードを</span>
          <span className="text-xs font-bold">{op === "or" ? "OR" : "AND"}検索中</span>
        </button>

        <div ref={wrapperRef} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            value={value}
            onChange={e => {
              const v = e.target.value;
              setValue(v);
              if (v === "") {
                setOpen(false);
                startTransition(() => router.push("/search"));
              }
            }}
            onFocus={() => setOpen(true)}
            placeholder="検索ワードを入力してください"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            aria-label="リポジトリ検索"
            autoComplete="off"
          />

          {open && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
              {suggestions.map((s, i) => (
                <li key={i} className="border-b border-slate-100 last:border-0">
                  <div
                    onMouseDown={e => { e.preventDefault(); handleSelect(s); }}
                    className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-slate-50"
                  >
                    <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="flex-1 truncate text-sm text-slate-700">{s}</span>
                    <span
                      onMouseDown={e => deleteHistory(s, e)}
                      className="shrink-0 cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-400/30 transition-colors hover:from-sky-300 hover:to-indigo-400 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:justify-start"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        検索
      </button>
    </form>
  );
}
