"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  perPage: number;
  query: string;
}

export function Pagination({
  currentPage,
  totalCount,
  perPage,
  query,
}: PaginationProps) {
  const totalPages = Math.min(Math.ceil(totalCount / perPage), 34);
  if (totalPages <= 1) return null;

  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  function pageHref(page: number) {
    const params = new URLSearchParams({ q: query, page: String(page) });
    return `/search?${params.toString()}`;
  }

  const pages = buildPageNumbers(currentPage, totalPages);

  return (
    <nav aria-label="ページネーション" className="flex items-center justify-center gap-1">
      <Link
        href={pageHref(currentPage - 1)}
        aria-disabled={!hasPrev}
        tabIndex={hasPrev ? 0 : -1}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-md border text-sm transition-colors",
          hasPrev
            ? "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            : "pointer-events-none border-slate-200 text-slate-300"
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </Link>

      {pages.map((page, i) =>
        page === "..." ? (
          <span key={`ellipsis-${i}`} className="px-1 text-slate-400 select-none">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={pageHref(page as number)}
            aria-current={page === currentPage ? "page" : undefined}
            className={cn(
              "flex h-9 min-w-9 items-center justify-center rounded-md border px-2 text-sm transition-colors",
              page === currentPage
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            {page}
          </Link>
        )
      )}

      <Link
        href={pageHref(currentPage + 1)}
        aria-disabled={!hasNext}
        tabIndex={hasNext ? 0 : -1}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-md border text-sm transition-colors",
          hasNext
            ? "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            : "pointer-events-none border-slate-200 text-slate-300"
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}

function buildPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [1];

  if (current > 3) pages.push("...");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push("...");
  pages.push(total);

  return pages;
}
