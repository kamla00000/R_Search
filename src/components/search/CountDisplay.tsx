"use client";

import { useSearchState } from "@/contexts/SearchStateContext";
import { useSearchParams } from "next/navigation";

export function CountDisplay() {
  const { totalCount } = useSearchState();
  const q = useSearchParams().get("q") ?? "";

  if (!q || totalCount === null) return null;

  return (
    <p className="text-sm text-slate-500">
      約{" "}
      <span className="font-medium text-slate-800">{totalCount.toLocaleString()}</span>{" "}
      件のリポジトリ
    </p>
  );
}
