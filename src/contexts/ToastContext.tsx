"use client";

import { createContext, useCallback, useContext, useState } from "react";

type ToastAlign = "left" | "right" | "center";

interface ToastItem {
  id: number;
  message: string;
  x: number;
  y: number;
  align: ToastAlign;
}

interface ToastContextValue {
  showToast: (message: string, x: number, y: number, align?: ToastAlign) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, x: number, y: number, align: ToastAlign = "center") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, x, y, align }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.map(t => (
        <div
          key={t.id}
          style={
            t.align === "right"
              ? { top: t.y + 6, right: window.innerWidth - t.x }
              : t.align === "left"
              ? { top: t.y + 6, left: t.x }
              : { top: t.y + 6, left: t.x, transform: "translateX(-50%)" }
          }
          className="pointer-events-none fixed z-[200] animate-[toast-in_150ms_ease-out_forwards] whitespace-pre-line rounded-xl border border-white/20 bg-white/20 px-3 py-1.5 text-center text-xs leading-relaxed text-slate-900 shadow-md backdrop-blur-md"
        >
          {t.message}
        </div>
      ))}
    </ToastContext.Provider>
  );
}
