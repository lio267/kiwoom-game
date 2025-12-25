"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  side?: "top" | "bottom";
  align?: "center" | "start" | "end";
}

/**
 * 경량 CSS 기반 툴팁 컴포넌트
 * hover 시 설명 텍스트를 표시합니다.
 */
export function Tooltip({
  content,
  children,
  className,
  side = "bottom",
  align = "center",
}: TooltipProps) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-[220px] scale-95 rounded-lg px-3 py-2 text-xs font-medium leading-relaxed opacity-0 shadow-lg transition-all duration-200",
          // 라이트: 다크 배경, 다크: 밝은 배경
          "bg-slate-800 text-white",
          "dark:bg-popover dark:text-popover-foreground dark:border dark:border-border",
          "group-hover:scale-100 group-hover:opacity-100",
          // 수직 위치
          side === "top" && "bottom-full mb-2",
          side === "bottom" && "top-full mt-2",
          // 수평 정렬
          align === "center" && "left-1/2 -translate-x-1/2",
          align === "start" && "left-0",
          align === "end" && "right-0"
        )}
      >
        {content}
        {/* 화살표 */}
        <span
          className={cn(
            "absolute h-2 w-2 rotate-45",
            "bg-slate-800 dark:bg-popover dark:border-l dark:border-t dark:border-border",
            side === "top" && "-bottom-1",
            side === "bottom" && "-top-1",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "start" && "left-3",
            align === "end" && "right-3"
          )}
        />
      </span>
    </span>
  );
}
