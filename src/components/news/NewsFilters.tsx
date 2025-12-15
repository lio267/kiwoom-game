"use client";

import { useCallback, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { NewsSortType, NewsPeriodFilter } from "@/lib/news";

type NewsFiltersProps = {
  sort: NewsSortType;
  period: NewsPeriodFilter;
  keyword: string;
  onSortChange: (value: NewsSortType) => void;
  onPeriodChange: (value: NewsPeriodFilter) => void;
  onKeywordChange: (value: string) => void;
  showKeywordFilter?: boolean;
};

const sortOptions: { value: NewsSortType; label: string }[] = [
  { value: "latest", label: "최신순" },
  { value: "relevance", label: "관련도순 (준비 중)" },
];

const periodOptions: { value: NewsPeriodFilter; label: string }[] = [
  { value: "24h", label: "24시간" },
  { value: "7d", label: "7일" },
  { value: "30d", label: "30일" },
  { value: "all", label: "전체 기간" },
];

type SimpleSelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
};

function SimpleSelect<T extends string>({
  value,
  onChange,
  options,
  className,
}: SimpleSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? value;

  const handleSelect = (val: T) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onBlur={(e) => {
          if (!containerRef.current?.contains(e.relatedTarget as Node)) {
            setIsOpen(false);
          }
        }}
        className={cn(
          "flex h-8 items-center justify-between gap-2 rounded-lg border px-3 text-xs",
          "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800",
          "hover:border-zinc-300 dark:hover:border-zinc-600",
          "focus:outline-none focus:ring-2 focus:ring-zinc-400"
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <svg
          className={cn("h-3 w-3 transition-transform", isOpen && "rotate-180")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-20 mt-1 w-full min-w-[120px] overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSelect(option.value)}
              className={cn(
                "flex w-full items-center px-3 py-2 text-left text-xs transition",
                option.value === value
                  ? "bg-zinc-100 font-medium dark:bg-zinc-700"
                  : "hover:bg-zinc-50 dark:hover:bg-zinc-700/50"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function NewsFilters({
  sort,
  period,
  keyword,
  onSortChange,
  onPeriodChange,
  onKeywordChange,
  showKeywordFilter = true,
}: NewsFiltersProps) {
  const handleKeywordChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onKeywordChange(e.target.value);
    },
    [onKeywordChange]
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* 정렬 */}
      <SimpleSelect
        value={sort}
        onChange={onSortChange}
        options={sortOptions}
        className="w-[130px]"
      />

      {/* 기간 */}
      <SimpleSelect
        value={period}
        onChange={onPeriodChange}
        options={periodOptions}
        className="w-[100px]"
      />

      {/* 키워드 필터 */}
      {showKeywordFilter && (
        <Input
          id="news-keyword-filter"
          name="news-keyword-filter"
          type="search"
          placeholder="키워드..."
          value={keyword}
          onChange={handleKeywordChange}
          className="h-8 w-28 text-xs"
        />
      )}
    </div>
  );
}
