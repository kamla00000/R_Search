import { Suspense } from "react";
import { SearchBar } from "@/components/search/SearchBar";
import { FilterBar } from "@/components/search/FilterBar";
import { InfiniteResults } from "@/components/search/InfiniteResults";
import { SearchStateProvider } from "@/contexts/SearchStateContext";
import { CountDisplay } from "@/components/search/CountDisplay";
import { SearchFilterSticky } from "@/components/search/SearchFilterSticky";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;

  return (
    <SearchStateProvider>
      <div className="-mt-6">
        {/* sticky エリア：main 横幅いっぱい */}
        <SearchFilterSticky>
          <Suspense fallback={null}>
            <FilterBar />
          </Suspense>
          <Suspense fallback={null}>
            <SearchBar defaultValue={q} />
          </Suspense>
          <Suspense fallback={null}>
            <CountDisplay />
          </Suspense>
        </SearchFilterSticky>

        {/* スクロール対象の結果：max-w-4xl を維持 */}
        <div className="mx-auto max-w-4xl wide:max-w-6xl mt-2">
          <Suspense>
            <InfiniteResults />
          </Suspense>
        </div>
      </div>
    </SearchStateProvider>
  );
}
