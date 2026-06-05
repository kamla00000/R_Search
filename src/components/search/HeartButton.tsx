"use client";

import { useState, useRef } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";

interface Particle {
  id: number;
  x: number;
  delay: number;
}

interface HeartButtonProps {
  pressed: boolean;
  onToggle: () => void;
  ariaLabel: string;
  heartClassName?: string;
  className?: string;
  alwaysFilled?: boolean;
  addMessage?: string;
  removeMessage?: string;
  toastAlign?: "left" | "right" | "center";
}

export function HeartButton({
  pressed,
  onToggle,
  ariaLabel,
  heartClassName = "h-4 w-4",
  className,
  alwaysFilled = false,
  addMessage,
  removeMessage,
  toastAlign = "center",
}: HeartButtonProps) {
  const [anim, setAnim] = useState<"add" | "remove" | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { showToast } = useToast();

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (timerRef.current) clearTimeout(timerRef.current);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = toastAlign === "right" ? rect.right
             : toastAlign === "left"  ? rect.left
             : rect.left + rect.width / 2;
    const y = rect.bottom;

    if (!pressed) {
      onToggle();
      if (addMessage) showToast(addMessage, x, y, toastAlign);
      setParticles(
        Array.from({ length: 5 }, (_, i) => ({
          id: Date.now() + i,
          x: (i - 2) * 9,
          delay: i * 80,
        }))
      );
      setAnim("add");
      timerRef.current = setTimeout(() => {
        setAnim(null);
        setParticles([]);
      }, 1000);
    } else {
      if (removeMessage) showToast(removeMessage, x, y, toastAlign);
      setAnim("remove");
      timerRef.current = setTimeout(() => {
        onToggle();
        setAnim(null);
      }, 450);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={pressed}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full cursor-pointer transition-all focus:outline-none hover:scale-125 hover:bg-red-50",
        pressed && anim !== "remove"
          ? "text-red-500"
          : "text-slate-400 hover:text-red-400",
        className
      )}
    >
      {/* メインアイコン — remove中は非表示 */}
      <Heart
        className={cn(heartClassName, anim === "remove" && "opacity-0")}
        fill={anim === "remove" ? "none" : pressed ? "currentColor" : alwaysFilled ? "white" : "none"}
        strokeWidth={2}
      />

      {/* 追加エフェクト: ♥ が湧き出る */}
      {anim === "add" &&
        particles.map((p) => (
          <span
            key={p.id}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-red-400"
            style={{
              marginLeft: p.x,
              fontSize: "10px",
              lineHeight: 1,
              opacity: 0,
              animation: `heart-float 700ms ease-out ${p.delay}ms forwards`,
            }}
          >
            ♥
          </span>
        ))}

      {/* 解除エフェクト: ハートが左右に割れて落ちる */}
      {anim === "remove" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-red-400"
            style={{
              clipPath: "inset(0 50% 0 0)",
              animation: "heart-split-left 420ms ease-in forwards",
            }}
          >
            <Heart className={heartClassName} fill="currentColor" strokeWidth={2} />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-red-400"
            style={{
              clipPath: "inset(0 0 0 50%)",
              animation: "heart-split-right 420ms ease-in forwards",
            }}
          >
            <Heart className={heartClassName} fill="currentColor" strokeWidth={2} />
          </span>
        </>
      )}
    </button>
  );
}
