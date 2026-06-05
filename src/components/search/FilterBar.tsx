"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown, Star, GitFork, CircleDot,
  ArrowUp, ArrowDown, Code,
  CircleCheck, CircleDashed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  "JavaScript", "TypeScript", "Python", "Go", "Rust", "Java",
  "C++", "C", "C#", "Ruby", "Swift", "Kotlin", "PHP",
  "HTML", "CSS", "Shell", "R", "Scala", "Dart", "Elixir",
];

const SORTS = [
  { field: "stars",              label: "Star",  icon: Star,      color: "text-amber-400",   fill: "currentColor" },
  { field: "forks",              label: "Fork",  icon: GitFork,   color: "text-violet-500",  fill: "none" },
  { field: "help-wanted-issues", label: "Issue", icon: CircleDot, color: "text-emerald-500", fill: "none" },
];

const CHECKBOXES = [
  { key: "repo",   label: "リポジトリ" },
  { key: "author", label: "作者"       },
  { key: "topic",  label: "タグ"       },
] as const;

function parseTargets(raw: string | null): Set<string> {
  const set = new Set((raw ?? "repo").split(",").filter(Boolean));
  return set.size > 0 ? set : new Set(["repo"]);
}

export function FilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const targets = parseTargets(searchParams.get("target"));
  const lang    = searchParams.get("lang")  ?? "";
  const sort    = searchParams.get("sort")  ?? "stars";
  const order   = (searchParams.get("order") ?? "desc") as "asc" | "desc";

  function push(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) params.set(k, v); else params.delete(k);
    }
    params.delete("page");
    router.push(`/search?${params.toString()}`);
  }

  function handleCheck(key: string, on: boolean) {
    const next = new Set(targets);
    if (on) next.add(key); else next.delete(key);
    if (next.size === 0) next.add("repo"); // 最低1つは保持
    push({ target: Array.from(next).join(",") });
  }

  function handleSortClick(field: string) {
    if (sort !== field)        push({ sort: field, order: "desc" });
    else if (order === "desc") push({ sort: field, order: "asc"  });
    else                       push({ sort: "",    order: ""      });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* 検索対象チェックボックス */}
      <div className="flex items-center gap-4">
        {CHECKBOXES.map(({ key, label }) => {
          const isChecked = targets.has(key);
          return (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-1.5 select-none text-xs font-medium text-slate-700"
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => handleCheck(key, e.target.checked)}
                className="sr-only"
              />
              {isChecked
                ? <CircleCheck className="h-4 w-4 text-blue-600 transition-colors" />
                : <CircleDashed className="h-4 w-4 text-slate-300 transition-colors" />
              }
              {label}
            </label>
          );
        })}
      </div>

      {/* 言語 */}
      <div className="relative flex items-center">
        <Code className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-slate-400" />
        <select
          value={lang}
          onChange={(e) => push({ lang: e.target.value })}
          className="h-8 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-7 pr-7 text-xs font-medium text-slate-600 focus:border-blue-400 focus:outline-none"
        >
          <option value="">全ての言語</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>

      {/* ソート */}
      <div className="flex gap-1">
        {SORTS.map(({ field, label, icon: Icon, color, fill }) => {
          const active = sort === field;
          return (
            <button
              key={field}
              type="button"
              onClick={() => handleSortClick(field)}
              className={cn(
                "flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              <Icon className={cn("h-3 w-3", color)} fill={fill} />
              <span className="hidden md:inline">{label}</span>
              {active && (
                order === "desc"
                  ? <ArrowDown className="h-3 w-3" />
                  : <ArrowUp   className="h-3 w-3" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
