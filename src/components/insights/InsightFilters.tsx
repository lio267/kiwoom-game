"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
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

/** 필터 섹션 아이콘 */
const FILTER_ICONS = {
  period: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  type: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  ),
  tag: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
    </svg>
  ),
  sort: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
    </svg>
  ),
};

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

  // 활성 필터 개수 계산
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.savedOnly) count++;
    if (filters.period !== "all") count++;
    if (filters.type !== "all") count++;
    if (filters.tag !== "all") count++;
    if (filters.sort !== "recommended") count++;
    return count;
  }, [filters]);

  return (
    <div className="space-y-5" role="group" aria-label="인사이트 필터">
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
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {FILTER_ICONS.period}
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
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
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
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {FILTER_ICONS.type}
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
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
              )}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      {/* 태그 필터 */}
      <div className="space-y-2.5">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-300">
          {FILTER_ICONS.tag}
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
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-300">
          {FILTER_ICONS.sort}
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
      <div className="pt-3 border-t border-slate-200 dark:border-zinc-700 flex items-center justify-between">
        <Button
          size="sm"
          variant="ghost"
          onClick={resetFilters}
          disabled={activeFilterCount === 0}
          className="text-sm text-slate-500 hover:text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          필터 초기화
        </Button>
        {activeFilterCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3182F6] px-2.5 py-1 text-xs font-medium text-white">
            <span>{activeFilterCount}개 필터 적용 중</span>
          </span>
        )}
      </div>
    </div>
  );
}
