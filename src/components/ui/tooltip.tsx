"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  side?: "top" | "bottom";
}

/**
 * 경량 CSS 기반 툴팁 컴포넌트
 * hover 시 설명 텍스트를 표시합니다.
 */
export function Tooltip({
  content,
  children,
  className,
  side = "top",
}: TooltipProps) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-[200px] scale-95 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200",
          "group-hover:scale-100 group-hover:opacity-100",
          "dark:bg-zinc-700",
          side === "top" && "bottom-full left-1/2 mb-2 -translate-x-1/2",
          side === "bottom" && "top-full left-1/2 mt-2 -translate-x-1/2"
        )}
      >
        {content}
        {/* 화살표 */}
        <span
          className={cn(
            "absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-slate-800 dark:bg-zinc-700",
            side === "top" && "-bottom-1",
            side === "bottom" && "-top-1"
          )}
        />
      </span>
    </span>
  );
}
