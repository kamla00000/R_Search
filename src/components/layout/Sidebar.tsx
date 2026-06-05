"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Search, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { LAST_SEARCH_KEY } from "@/components/search/SearchBar";
import { DETAIL_SOURCE_KEY } from "@/components/search/RepoCard";

export function Sidebar() {
  const pathname = usePathname();
  const [searchHref, setSearchHref] = useState("/search");
  const [detailSource, setDetailSource] = useState<"search" | "favorites">("search");

  useEffect(() => {
    const saved = sessionStorage.getItem(LAST_SEARCH_KEY);
    setSearchHref(saved ?? "/search");

    if (pathname.startsWith("/repo")) {
      const source = sessionStorage.getItem(DETAIL_SOURCE_KEY);
      setDetailSource(source === "favorites" ? "favorites" : "search");
    }
  }, [pathname]);

  const isOnDetail = pathname.startsWith("/repo");

  const navItems = [
    { href: searchHref, key: "search", label: "リポジトリ検索", icon: Search },
    { href: "/favorites", key: "favorites", label: "お気に入り", icon: Heart },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-12 flex-col border-r border-slate-200 bg-white md:w-16 lg:w-64">
      <div className="flex h-12 items-center justify-center border-b border-slate-200 md:h-16 lg:justify-start lg:gap-2 lg:px-6">
        <Image src="/icon.webp" alt="logo" width={28} height={28} className="rounded-sm md:hidden" />
        <Image src="/icon.webp" alt="logo" width={40} height={40} className="hidden rounded-sm md:block lg:block" />
        <span className="hidden flex-col italic leading-tight lg:flex" style={{ fontFamily: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif' }}>
          <span className="text-sm">
            <span className="bg-gradient-to-br from-sky-400 to-indigo-500 bg-clip-text font-extrabold text-transparent">R</span>
            <span className="font-bold text-slate-700">epository</span>
          </span>
          <span className="text-sm">
            <span className="bg-gradient-to-br from-sky-400 to-indigo-500 bg-clip-text font-extrabold text-transparent">S</span>
            <span className="font-bold text-slate-700">earch</span>
          </span>
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-1 py-4 md:px-2 lg:px-3">
        <ul className="space-y-1">
          {navItems.map(({ href, key, label, icon: Icon }) => {
            const isActive = isOnDetail
              ? (key === "search" && detailSource === "search") ||
                (key === "favorites" && detailSource === "favorites")
              : key === "search"
                ? pathname === "/" || pathname.startsWith("/search")
                : pathname.startsWith("/favorites");
            return (
              <li key={key}>
                <Link
                  href={href}
                  scroll={key === "search" ? false : undefined}
                  className={cn(
                    "flex items-center justify-center rounded-md px-0 py-2 text-sm font-medium transition-colors lg:justify-start lg:gap-3 lg:px-3",
                    isActive
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="hidden lg:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

    </aside>
  );
}
