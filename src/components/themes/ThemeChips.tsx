"use client";

import { memo, useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { Theme } from "@/lib/theme";

type ThemeChipsProps = {
  themes: Theme[];
  selectedThemeId: string | null;
  onSelect: (themeId: string) => void;
  isLoading?: boolean;
};

type ThemeChipProps = {
  theme: Theme;
  isSelected: boolean;
  onClick: () => void;
};

const ThemeChip = memo(function ThemeChip({
  theme,
  isSelected,
  onClick,
}: ThemeChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all",
        "focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2",
        isSelected
          ? "bg-zinc-900 text-white shadow-md dark:bg-white dark:text-zinc-900"
          : "bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-white",
        "border border-zinc-200 dark:border-zinc-700",
        isSelected && "border-transparent"
      )}
    >
      {theme.name}
    </button>
  );
});

export function ThemeChips({
  themes,
  selectedThemeId,
  onSelect,
  isLoading,
}: ThemeChipsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showLeftGradient, setShowLeftGradient] = useState(false);
  const [showRightGradient, setShowRightGradient] = useState(false);

  // 스크롤 위치에 따른 그라데이션 표시
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateGradients = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setShowLeftGradient(scrollLeft > 10);
      setShowRightGradient(scrollLeft < scrollWidth - clientWidth - 10);
    };

    updateGradients();
    container.addEventListener("scroll", updateGradients);
    window.addEventListener("resize", updateGradients);

    return () => {
      container.removeEventListener("scroll", updateGradients);
      window.removeEventListener("resize", updateGradients);
    };
  }, [themes]);

  if (isLoading) {
    return (
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-20 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700"
          />
        ))}
      </div>
    );
  }

  if (themes.length === 0) {
    return (
      <p className="text-sm text-zinc-500">사용 가능한 테마가 없습니다.</p>
    );
  }

  return (
    <div className="relative">
      {/* 왼쪽 그라데이션 */}
      {showLeftGradient && (
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-8 bg-gradient-to-r from-white to-transparent dark:from-zinc-900" />
      )}

      {/* 오른쪽 그라데이션 */}
      {showRightGradient && (
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-8 bg-gradient-to-l from-white to-transparent dark:from-zinc-900" />
      )}

      {/* 스크롤 가능한 칩 컨테이너 */}
      <div
        ref={containerRef}
        className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {themes.map((theme) => (
          <ThemeChip
            key={theme.id}
            theme={theme}
            isSelected={selectedThemeId === theme.id}
            onClick={() => onSelect(theme.id)}
          />
        ))}
      </div>
    </div>
  );
}
