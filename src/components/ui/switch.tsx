"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked, onCheckedChange, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onCheckedChange?.(!checked)}
        className={cn(
          // 기본 트랙 스타일
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 transition-colors duration-200",
          // 포커스 링
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          // ON/OFF 상태별 색상
          checked
            ? "border-transparent bg-[#3182F6] dark:bg-[#3182F6]"
            : "border-transparent bg-zinc-200 dark:bg-zinc-700",
          className
        )}
        {...props}
      >
        {/* Thumb (동그란 노브) - 항상 밝은 색으로 */}
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 rounded-full shadow-md transition-transform duration-200",
            // Thumb 색상: 라이트/다크 모두 밝은 흰색
            "bg-white dark:bg-zinc-100",
            // ON/OFF에 따른 위치 이동
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    );
  }
);
Switch.displayName = "Switch";
