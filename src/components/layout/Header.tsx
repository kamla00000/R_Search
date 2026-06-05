"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const breadcrumbMap: Record<string, string> = {
  "/search": "リポジトリ検索",
  "/favorites": "お気に入り",
};

function getBreadcrumb(pathname: string): string {
  if (breadcrumbMap[pathname]) return breadcrumbMap[pathname];
  if (pathname.startsWith("/repo/")) return "リポジトリ詳細";
  return "RepositorySearch";
}

function useViewportSize() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

export function Header() {
  const pathname = usePathname();
  const size = useViewportSize();

  return (
    <header className="fixed left-12 right-0 top-0 z-30 flex h-12 items-center border-b border-slate-200 bg-white px-4 md:left-16 md:h-16 md:px-6 lg:left-64">
      <h1 className="text-base font-semibold text-slate-800">
        {getBreadcrumb(pathname)}
      </h1>
      {size && (
        <span className="ml-auto hidden font-mono text-[11px] text-slate-400">
          {size.w} × {size.h}
        </span>
      )}
    </header>
  );
}
