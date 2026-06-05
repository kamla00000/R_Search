"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { LAST_SEARCH_KEY } from "@/components/search/SearchBar";

export function BackToSearchLink() {
  const [href, setHref] = useState("/search");

  useEffect(() => {
    const saved = sessionStorage.getItem(LAST_SEARCH_KEY);
    if (saved) setHref(saved);
  }, []);

  return (
    <Link
      href={href}
      scroll={false}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900"
    >
      <ArrowLeft className="h-4 w-4" />
      検索結果に戻る
    </Link>
  );
}
