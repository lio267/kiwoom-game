"use client";

import { useState } from "react";
import { NewsCard, NewsCardSkeleton } from "./NewsCard";
import { Button } from "@/components/ui/button";
import type { NormalizedNewsItem } from "@/lib/news";

type NewsListProps = {
  items: NormalizedNewsItem[];
  isLoading?: boolean;
  selectedId?: string | null;
  onSelect?: (item: NormalizedNewsItem) => void;
  onResetFilters?: () => void;
  emptyMessage?: string;
  compact?: boolean;
  /** 2열 그리드 레이아웃 사용 */
  useGrid?: boolean;
  /** 초기 표시 개수 (기본 8) */
  initialCount?: number;
};

export function NewsList({
  items,
  isLoading,
  selectedId,
  onSelect,
  onResetFilters,
  emptyMessage = "해당 조건의 항목이 없습니다.",
  compact = true,
  useGrid = true,
  initialCount = 8,
}: NewsListProps) {
  const [showAll, setShowAll] = useState(false);

  // 표시할 아이템 수 결정
  const displayItems = showAll ? items : items.slice(0, initialCount);
  const hasMore = items.length > initialCount;

  if (isLoading) {
    return (
      <div className={useGrid ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}>
        {Array.from({ length: 4 }).map((_, index) => (
          <NewsCardSkeleton key={index} compact={compact} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <svg
          className="h-12 w-12 text-zinc-300 dark:text-zinc-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
          />
        </svg>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {emptyMessage}
        </p>
        {onResetFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-2"
          >
            필터 초기화
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 뉴스 그리드/리스트 */}
      <div className={useGrid ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}>
        {displayItems.map((item) => (
          <NewsCard
            key={item.id}
            item={item}
            isSelected={selectedId === item.id}
            onClick={onSelect ? () => onSelect(item) : undefined}
            compact={compact}
          />
        ))}
      </div>

      {/* 더보기/접기 버튼 */}
      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            {showAll ? (
              <>
                접기
                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </>
            ) : (
              <>
                더보기 ({items.length - initialCount}개)
                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
