"use client";

import { Button } from "@/components/ui/button";
import { useInsightStore } from "@/store/insightStore";
import { INSIGHT_TAGS } from "@/data/insightFeed";
import {
  PERIOD_LABELS,
  TYPE_LABELS,
  SORT_LABELS,
  type InsightFilters as InsightFiltersType,
  type InsightType,
} from "@/types";
import { cn } from "@/lib/utils";

interface InsightFiltersProps {
  /** 필터 변경 콜백 */
  onFilterChange?: (filters: InsightFiltersType) => void;
}

export function InsightFilters({ onFilterChange }: InsightFiltersProps) {
  const { filters, setFilters, resetFilters, savedIds } = useInsightStore();

  const handleFilterChange = (newFilters: Partial<InsightFiltersType>) => {
    setFilters(newFilters);
    onFilterChange?.({ ...filters, ...newFilters });
  };

  return (
    <div className="space-y-5">
      {/* 저장됨 / 전체 토글 */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={!filters.savedOnly ? "primary" : "outline"}
          onClick={() => handleFilterChange({ savedOnly: false })}
          className="text-sm"
        >
          전체
        </Button>
        <Button
          size="sm"
          variant={filters.savedOnly ? "primary" : "outline"}
          onClick={() => handleFilterChange({ savedOnly: true })}
          className="text-sm"
        >
          📌 저장됨 ({savedIds.length})
        </Button>
      </div>

      {/* 기간 필터 */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
          기간
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PERIOD_LABELS) as Array<InsightFiltersType["period"]>).map(
            (period) => (
              <button
                key={period}
                onClick={() => handleFilterChange({ period })}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                  filters.period === period
                    ? "bg-slate-800 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                )}
              >
                {PERIOD_LABELS[period]}
              </button>
            )
          )}
        </div>
      </div>

      {/* 타입 필터 */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
          유형
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(TYPE_LABELS) as Array<InsightType | "all">).map((type) => (
            <button
              key={type}
              onClick={() => handleFilterChange({ type })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                filters.type === type
                  ? "bg-slate-800 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              )}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      {/* 태그 필터 */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
          테마
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleFilterChange({ tag: "all" })}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
              filters.tag === "all"
                ? "bg-slate-800 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            )}
          >
            전체
          </button>
          {INSIGHT_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleFilterChange({ tag })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                filters.tag === tag
                  ? "bg-slate-800 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* 정렬 */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
          정렬
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SORT_LABELS) as Array<InsightFiltersType["sort"]>).map(
            (sort) => (
              <button
                key={sort}
                onClick={() => handleFilterChange({ sort })}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all",
                  filters.sort === sort
                    ? "bg-slate-800 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                )}
              >
                {SORT_LABELS[sort]}
              </button>
            )
          )}
        </div>
      </div>

      {/* 필터 초기화 */}
      <div className="pt-2 border-t border-slate-200 dark:border-zinc-700">
        <Button
          size="sm"
          variant="ghost"
          onClick={resetFilters}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          필터 초기화
        </Button>
      </div>
    </div>
  );
}
