"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function SearchFilterSticky({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    function onScroll() {
      if (window.innerWidth >= 768) {
        setHidden(false);
        return;
      }
      const y = window.scrollY;
      const diff = y - lastY.current;
      if (diff > 0 && y > 60) {
        setHidden(true);
      } else if (diff < 0) {
        setHidden(false);
      }
      lastY.current = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "sticky top-12 z-20 -mx-1.5 bg-[#f8fafc]/90 px-1.5 py-1.5 border-b border-slate-200",
        "md:top-16 md:-mx-6 md:px-6 md:pb-3 md:pt-4",
        "transition-transform duration-150 ease-in-out",
        hidden && "-translate-y-full pointer-events-none"
      )}
    >
      <div className="mx-auto max-w-4xl wide:max-w-6xl space-y-1 md:space-y-3">
        {children}
      </div>
    </div>
  );
}
