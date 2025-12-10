"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ThemeItem } from "@/lib/theme";

type ThemeSummaryBarProps = {
  themeName: string;
  items: ThemeItem[];
  isLoading?: boolean;
  onAddStock: () => void;
  onRefresh?: () => void;
  /** MY 테마 여부 */
  isMyTheme?: boolean;
};

export function ThemeSummaryBar({
  themeName,
  items,
  isLoading,
  onAddStock,
  onRefresh,
  isMyTheme = false,
}: ThemeSummaryBarProps) {
  const recommendedCount = items.filter((i) => i.isRecommended).length;
  const customCount = isMyTheme
    ? items.length // MY 테마는 모든 종목이 "내 종목"
    : items.filter((i) => i.isCustom && !i.isRecommended).length;
  const totalCount = items.length;

  // 상위 등락률 계산
  const topGainer = items.reduce(
    (max, item) => (item.changeRate > max.changeRate ? item : max),
    { changeRate: -Infinity, name: "", code: "" } as ThemeItem
  );
  const topLoser = items.reduce(
    (min, item) => (item.changeRate < min.changeRate ? item : min),
    { changeRate: Infinity, name: "", code: "" } as ThemeItem
  );

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-800/30 sm:flex-row sm:items-center sm:justify-between">
      {/* 왼쪽: 테마명 + 종목 수 */}
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
          {themeName}
        </h3>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            총 {totalCount}종목
          </Badge>
          {/* MY 테마가 아닐 때만 추천 개수 표시 */}
          {!isMyTheme && recommendedCount > 0 && (
            <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs">
              추천 {recommendedCount}
            </Badge>
          )}
          {/* MY 테마 또는 커스텀 종목이 있을 때 표시 */}
          {(isMyTheme || customCount > 0) && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs">
              내 종목 {customCount}
            </Badge>
          )}
        </div>

        {/* 등락 요약 (데이터가 있을 때만) */}
        {!isLoading && items.length > 0 && topGainer.changeRate !== -Infinity && (
          <div className="hidden items-center gap-2 text-xs sm:flex">
            <span className="text-zinc-400">|</span>
            <span className="text-red-500">
              ▲ {topGainer.name} +{topGainer.changeRate.toFixed(1)}%
            </span>
            {topLoser.changeRate !== Infinity && topLoser.changeRate < 0 && (
              <span className="text-blue-500">
                ▼ {topLoser.name} {topLoser.changeRate.toFixed(1)}%
              </span>
            )}
          </div>
        )}
      </div>

      {/* 오른쪽: 액션 버튼 */}
      <div className="flex items-center gap-2">
        {onRefresh && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (!isLoading) {
                onRefresh();
              }
            }}
            className="h-8 px-3"
          >
            <svg
              className={`mr-1.5 h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            {isLoading ? "로딩 중..." : "새로고침"}
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={onAddStock}
          className="h-8 px-3"
        >
          <svg
            className="mr-1.5 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
          종목 추가
        </Button>
      </div>
    </div>
  );
}
