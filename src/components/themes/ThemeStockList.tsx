"use client";

import { memo } from "react";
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
import { cn } from "@/lib/utils";
import type { ThemeItem } from "@/lib/theme";

type ThemeStockListProps = {
  items: ThemeItem[];
  isLoading?: boolean;
  onRemoveCustom?: (code: string) => void;
  /** 모바일에서 카드 뷰 사용 */
  useCardView?: boolean;
};

// 단일 행 컴포넌트 (memo로 최적화)
const ThemeStockRow = memo(function ThemeStockRow({
  item,
  onRemove,
}: {
  item: ThemeItem;
  onRemove?: () => void;
}) {
  const colorClass =
    item.change > 0
      ? "text-red-500"
      : item.change < 0
        ? "text-blue-500"
        : "";

  const canRemove = item.isCustom && !item.isRecommended;

  return (
    <TableRow className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
      {/* 종목코드 + 이름 */}
      <TableCell className="font-medium">
        <Link
          href={`/stock/${item.code}`}
          className="hover:underline"
        >
          <span className="font-semibold">{item.name}</span>
          <span className="ml-2 text-xs text-zinc-400">{item.code}</span>
        </Link>
      </TableCell>

      {/* 배지 */}
      <TableCell>
        <div className="flex gap-1">
          {item.isRecommended && (
            <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] px-1.5 py-0">
              추천
            </Badge>
          )}
          {item.isCustom && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] px-1.5 py-0">
              내 종목
            </Badge>
          )}
        </div>
      </TableCell>

      {/* 현재가 */}
      <TableCell className="text-right font-mono">
        {item.price > 0 ? item.price.toLocaleString() : "-"}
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
            onClick={onRemove}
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
  onRemove,
}: {
  item: ThemeItem;
  onRemove?: () => void;
}) {
  const colorClass =
    item.change > 0
      ? "text-red-500"
      : item.change < 0
        ? "text-blue-500"
        : "";

  const canRemove = item.isCustom && !item.isRecommended;

  return (
    <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
      {/* 왼쪽: 종목 정보 */}
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Link
            href={`/stock/${item.code}`}
            className="font-semibold text-zinc-900 hover:underline dark:text-white"
          >
            {item.name}
          </Link>
          {item.isRecommended && (
            <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] px-1.5 py-0">
              추천
            </Badge>
          )}
          {item.isCustom && !item.isRecommended && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] px-1.5 py-0">
              내 종목
            </Badge>
          )}
        </div>
        <p className="mt-1 text-xs text-zinc-500">{item.code}</p>
      </div>

      {/* 오른쪽: 가격 정보 */}
      <div className="text-right">
        <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-white">
          {item.price > 0 ? item.price.toLocaleString() : "-"}
        </p>
        <p className={cn("text-xs font-mono", colorClass)}>
          {item.changeRate !== 0
            ? `${item.changeRate > 0 ? "+" : ""}${item.changeRate.toFixed(2)}%`
            : "-"}
        </p>
      </div>

      {/* 삭제 버튼 */}
      {canRemove && onRemove && (
        <button
          onClick={onRemove}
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
}: ThemeStockListProps) {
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

  // 모바일 카드 뷰
  if (useCardView) {
    return (
      <div className="space-y-3">
        {items.map((item) => (
          <ThemeStockCard
            key={item.code}
            item={item}
            onRemove={
              onRemoveCustom && item.isCustom && !item.isRecommended
                ? () => onRemoveCustom(item.code)
                : undefined
            }
          />
        ))}
      </div>
    );
  }

  // 데스크탑 테이블 뷰
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
      <Table>
        <TableHeader>
          <TableRow>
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
          {items.map((item) => (
            <ThemeStockRow
              key={item.code}
              item={item}
              onRemove={
                onRemoveCustom && item.isCustom && !item.isRecommended
                  ? () => onRemoveCustom(item.code)
                  : undefined
              }
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
