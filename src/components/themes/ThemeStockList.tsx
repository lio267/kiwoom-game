"use client";

import { memo, useState, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, buildAiInsightsUrl } from "@/lib/utils";
import type { ThemeItem } from "@/lib/theme";

type ThemeStockListProps = {
  items: ThemeItem[];
  isLoading?: boolean;
  onRemoveCustom?: (code: string) => void;
  /** 모바일에서 카드 뷰 사용 */
  useCardView?: boolean;
  /** MY 테마 여부 */
  isMyTheme?: boolean;
  /** MY 테마 순서 이동 핸들러 (fromIndex -> toIndex) */
  onMove?: (fromIndex: number, toIndex: number) => void;
  /** 종목 선택 핸들러 (페이지 이동 대신 상위 컴포넌트에서 처리) */
  onSelectStock?: (code: string, name: string) => void;
  /** 상세 페이지 링크 아이콘 표시 여부 */
  showDetailLink?: boolean;
};

// 단일 행 컴포넌트 (memo로 최적화)
const ThemeStockRow = memo(function ThemeStockRow({
  item,
  index,
  onRemove,
  onRowClick,
  onSelectStock,
  showDetailLink = false,
  isMyTheme = false,
  isSelected = false,
  hasSelection = false,
}: {
  item: ThemeItem;
  index: number;
  onRemove?: () => void;
  onRowClick?: () => void;
  onSelectStock?: (code: string, name: string) => void;
  showDetailLink?: boolean;
  isMyTheme?: boolean;
  isSelected?: boolean;
  hasSelection?: boolean;
}) {
  const colorClass =
    item.change > 0
      ? "text-red-500"
      : item.change < 0
        ? "text-blue-500"
        : "";

  // MY 테마: 모든 종목 삭제 가능 / 일반 테마: 커스텀 전용만 삭제 가능
  const canRemove = isMyTheme || (item.isCustom && !item.isRecommended);

  return (
    <TableRow
      className={cn(
        "transition-colors",
        isMyTheme && "cursor-pointer",
        isSelected
          ? "bg-amber-100 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/30"
          : hasSelection
            ? "hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
            : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
      )}
    >
      {/* MY 테마: 순서 선택 버튼 */}
      {isMyTheme && (
        <TableCell className="w-[60px] px-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRowClick?.();
            }}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all",
              isSelected
                ? "bg-amber-500 text-white shadow-md"
                : hasSelection
                  ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-800/50"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
            )}
            aria-label={isSelected ? "선택 해제" : hasSelection ? "여기로 이동" : "선택"}
          >
            {isSelected ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              index + 1
            )}
          </button>
        </TableCell>
      )}

      {/* 종목코드 + 이름 */}
      <TableCell className="font-medium">
        <div className="flex items-center gap-2">
          {onSelectStock ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectStock(item.code, item.name);
              }}
              className="text-left hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 rounded-sm"
            >
              <span className="font-semibold">{item.name}</span>
              <span className="ml-2 text-xs text-zinc-400">{item.code}</span>
            </button>
          ) : (
            <Link
              href={buildAiInsightsUrl({ code: item.code, name: item.name })}
              className="hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-semibold">{item.name}</span>
              <span className="ml-2 text-xs text-zinc-400">{item.code}</span>
            </Link>
          )}
          {/* AI 해설 보기 아이콘 */}
          {showDetailLink && (
            <Link
              href={buildAiInsightsUrl({ code: item.code, name: item.name })}
              className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
              onClick={(e) => e.stopPropagation()}
              title="AI 해설 보기"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </Link>
          )}
        </div>
      </TableCell>

      {/* 배지 */}
      <TableCell>
        <div className="flex gap-1">
          {/* MY 테마가 아닐 때만 추천 배지 표시 */}
          {!isMyTheme && item.isRecommended && (
            <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] px-1.5 py-0">
              추천
            </Badge>
          )}
          {/* MY 테마이거나 커스텀 종목일 때 내 종목 배지 표시 */}
          {(isMyTheme || item.isCustom) && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] px-1.5 py-0">
              내 종목
            </Badge>
          )}
          {/* 선택됨 배지 */}
          {isSelected && (
            <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0">
              선택됨
            </Badge>
          )}
        </div>
      </TableCell>

      {/* 현재가 */}
      <TableCell className="text-right font-mono">
        <div className="flex items-center justify-end gap-1">
          {item.price > 0 ? item.price.toLocaleString() : "-"}
          {item.isStale && item.price > 0 && (
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">(지연)</span>
          )}
        </div>
      </TableCell>

      {/* 등락 */}
      <TableCell className={cn("text-right font-mono", colorClass)}>
        {item.change !== 0 && (item.change > 0 ? "+" : "")}
        {item.change !== 0 ? item.change.toLocaleString() : "-"}
      </TableCell>

      {/* 등락률 */}
      <TableCell className={cn("text-right font-mono", colorClass)}>
        {item.changeRate !== 0
          ? `${item.changeRate > 0 ? "+" : ""}${item.changeRate.toFixed(2)}%`
          : "-"}
      </TableCell>

      {/* 거래량 */}
      <TableCell className="text-right font-mono">
        {item.volume > 0 ? item.volume.toLocaleString() : "-"}
      </TableCell>

      {/* 삭제 버튼 */}
      <TableCell className="text-center">
        {canRemove && onRemove && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="rounded p-1 text-zinc-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/30"
            aria-label="삭제"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </TableCell>
    </TableRow>
  );
});

// 모바일 카드 컴포넌트
const ThemeStockCard = memo(function ThemeStockCard({
  item,
  index,
  onRemove,
  onCardClick,
  onSelectStock,
  showDetailLink = false,
  isMyTheme = false,
  isSelected = false,
  hasSelection = false,
}: {
  item: ThemeItem;
  index: number;
  onRemove?: () => void;
  onCardClick?: () => void;
  onSelectStock?: (code: string, name: string) => void;
  showDetailLink?: boolean;
  isMyTheme?: boolean;
  isSelected?: boolean;
  hasSelection?: boolean;
}) {
  const colorClass =
    item.change > 0
      ? "text-red-500"
      : item.change < 0
        ? "text-blue-500"
        : "";

  // MY 테마: 모든 종목 삭제 가능 / 일반 테마: 커스텀 전용만 삭제 가능
  const canRemove = isMyTheme || (item.isCustom && !item.isRecommended);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl border p-4 transition-all",
        isMyTheme && "cursor-pointer",
        isSelected
          ? "border-amber-400 bg-amber-50 dark:border-amber-600 dark:bg-amber-900/20"
          : hasSelection
            ? "border-indigo-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-zinc-800/50 dark:hover:border-indigo-600 dark:hover:bg-indigo-900/20"
            : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800/50"
      )}
    >
      {/* MY 테마: 순서 선택 버튼 */}
      {isMyTheme && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCardClick?.();
          }}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-all",
            isSelected
              ? "bg-amber-500 text-white shadow-md"
              : hasSelection
                ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-800/50"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
          )}
          aria-label={isSelected ? "선택 해제" : hasSelection ? "여기로 이동" : "선택"}
        >
          {isSelected ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            index + 1
          )}
        </button>
      )}

      {/* 왼쪽: 종목 정보 */}
      <div className="flex-1">
        <div className="flex items-center gap-2">
          {onSelectStock ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectStock(item.code, item.name);
              }}
              className="font-semibold text-zinc-900 hover:underline dark:text-white text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 rounded-sm"
            >
              {item.name}
            </button>
          ) : (
            <Link
              href={buildAiInsightsUrl({ code: item.code, name: item.name })}
              className="font-semibold text-zinc-900 hover:underline dark:text-white"
              onClick={(e) => e.stopPropagation()}
            >
              {item.name}
            </Link>
          )}
          {/* AI 해설 보기 아이콘 */}
          {showDetailLink && (
            <Link
              href={buildAiInsightsUrl({ code: item.code, name: item.name })}
              className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
              onClick={(e) => e.stopPropagation()}
              title="AI 해설 보기"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </Link>
          )}
          {/* MY 테마가 아닐 때만 추천 배지 표시 */}
          {!isMyTheme && item.isRecommended && (
            <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] px-1.5 py-0">
              추천
            </Badge>
          )}
          {/* MY 테마이거나 (커스텀이고 추천이 아닐 때) 내 종목 배지 표시 */}
          {(isMyTheme || (item.isCustom && !item.isRecommended)) && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] px-1.5 py-0">
              내 종목
            </Badge>
          )}
          {/* 선택됨 배지 */}
          {isSelected && (
            <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0">
              선택됨
            </Badge>
          )}
        </div>
        <p className="mt-1 text-xs text-zinc-500">{item.code}</p>
      </div>

      {/* 오른쪽: 가격 정보 */}
      <div className="text-right">
        <div className="flex items-center justify-end gap-1">
          <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-white">
            {item.price > 0 ? item.price.toLocaleString() : "-"}
          </p>
          {item.isStale && item.price > 0 && (
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">(지연)</span>
          )}
        </div>
        <p className={cn("text-xs font-mono", colorClass)}>
          {item.changeRate !== 0
            ? `${item.changeRate > 0 ? "+" : ""}${item.changeRate.toFixed(2)}%`
            : "-"}
        </p>
      </div>

      {/* 삭제 버튼 */}
      {canRemove && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-3 rounded p-1.5 text-zinc-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/30"
          aria-label="삭제"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
});

// 스켈레톤
function ThemeStockSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-16 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700"
        />
      ))}
    </div>
  );
}

export function ThemeStockList({
  items,
  isLoading,
  onRemoveCustom,
  useCardView = false,
  isMyTheme = false,
  onMove,
  onSelectStock,
  showDetailLink = false,
}: ThemeStockListProps) {
  // MY 테마 선택 상태 관리
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // 행/카드 클릭 핸들러
  const handleItemClick = useCallback(
    (clickedIndex: number) => {
      if (!isMyTheme || !onMove) return;

      if (selectedIndex === null) {
        // 아무것도 선택되지 않은 상태 → 선택
        setSelectedIndex(clickedIndex);
      } else if (selectedIndex === clickedIndex) {
        // 같은 행 클릭 → 선택 해제
        setSelectedIndex(null);
      } else {
        // 다른 행 클릭 → 이동 실행
        onMove(selectedIndex, clickedIndex);
        setSelectedIndex(null);
      }
    },
    [isMyTheme, onMove, selectedIndex]
  );

  if (isLoading) {
    return <ThemeStockSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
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
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="mt-4 text-sm text-zinc-500">
          이 테마에 표시할 종목이 없습니다.
        </p>
        <p className="text-xs text-zinc-400">
          &quot;종목 추가&quot; 버튼으로 원하는 종목을 추가해보세요.
        </p>
      </div>
    );
  }

  const hasSelection = selectedIndex !== null;

  // 모바일 카드 뷰
  if (useCardView) {
    return (
      <div className="space-y-3">
        {/* MY 테마 선택 안내 */}
        {isMyTheme && items.length > 1 && (
          <div className="rounded-lg bg-zinc-100 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            {hasSelection
              ? "이동할 위치의 번호를 클릭하세요. 같은 번호를 다시 클릭하면 취소됩니다."
              : "종목 순서를 변경하려면 이동할 종목의 번호를 클릭하세요."}
          </div>
        )}
        {items.map((item, index) => (
          <ThemeStockCard
            key={item.code}
            item={item}
            index={index}
            isMyTheme={isMyTheme}
            isSelected={selectedIndex === index}
            hasSelection={hasSelection}
            onRemove={
              onRemoveCustom && (isMyTheme || (item.isCustom && !item.isRecommended))
                ? () => onRemoveCustom(item.code)
                : undefined
            }
            onCardClick={() => handleItemClick(index)}
            onSelectStock={onSelectStock}
            showDetailLink={showDetailLink}
          />
        ))}
      </div>
    );
  }

  // 데스크탑 테이블 뷰
  return (
    <div className="space-y-2">
      {/* MY 테마 선택 안내 */}
      {isMyTheme && items.length > 1 && (
        <div className="rounded-lg bg-zinc-100 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          {hasSelection
            ? "이동할 위치의 번호를 클릭하세요. 같은 번호를 다시 클릭하면 취소됩니다."
            : "종목 순서를 변경하려면 이동할 종목의 번호를 클릭하세요."}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
        <Table>
          <TableHeader>
            <TableRow>
              {/* MY 테마: 순서 컬럼 */}
              {isMyTheme && <TableHead className="w-[60px]">순서</TableHead>}
              <TableHead className="min-w-[180px]">종목</TableHead>
              <TableHead className="w-[100px]">구분</TableHead>
              <TableHead className="text-right">현재가</TableHead>
              <TableHead className="text-right">전일대비</TableHead>
              <TableHead className="text-right">등락률</TableHead>
              <TableHead className="text-right">거래량</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <ThemeStockRow
                key={item.code}
                item={item}
                index={index}
                isMyTheme={isMyTheme}
                isSelected={selectedIndex === index}
                hasSelection={hasSelection}
                onRemove={
                  onRemoveCustom && (isMyTheme || (item.isCustom && !item.isRecommended))
                    ? () => onRemoveCustom(item.code)
                    : undefined
                }
                onRowClick={() => handleItemClick(index)}
                onSelectStock={onSelectStock}
                showDetailLink={showDetailLink}
              />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
