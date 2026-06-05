"use client";

import { createContext, useContext, useState } from "react";

interface SearchState {
  totalCount: number | null;
  setTotalCount: (n: number | null) => void;
}

const SearchStateContext = createContext<SearchState>({
  totalCount: null,
  setTotalCount: () => {},
});

export function SearchStateProvider({ children }: { children: React.ReactNode }) {
  const [totalCount, setTotalCount] = useState<number | null>(null);
  return (
    <SearchStateContext.Provider value={{ totalCount, setTotalCount }}>
      {children}
    </SearchStateContext.Provider>
  );
}

export function useSearchState() {
  return useContext(SearchStateContext);
}
