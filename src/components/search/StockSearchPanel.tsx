"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useStockSearch } from "@/hooks/useStockSearch";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";
import { formatDateLabel, formatNumber } from "@/lib/utils";

const MAX_RESULTS = 10;

export function StockSearchPanel() {
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword, 350);
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const setSelectedStock = useSelectedStockStore(
    (state) => state.setSelectedStock
  );

  const {
    data: results = [],
    isFetching,
    isError,
    error,
  } = useStockSearch(debouncedKeyword);

  useEffect(() => {
    if (isError) {
      const message =
        error instanceof Error ? error.message : "종목 검색 중 오류가 발생했습니다.";
      toast.error(message);
    }
  }, [isError, error]);

  const list = useMemo(() => {
    if (!Array.isArray(results)) {
      return [];
    }
    return results.slice(0, MAX_RESULTS);
  }, [results]);

  const handleSelect = (item: StockInfoItem) => {
    if (selectedStock?.code === item.code) {
      return;
    }
    setSelectedStock(item);
  };

  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle>종목 검색</CardTitle>
        <CardDescription>
          종목명 또는 코드를 입력하면 즉시 검색 결과가 표시됩니다.
        </CardDescription>
        <Input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="예) 삼성전자 또는 005930"
          autoComplete="off"
        />
      </CardHeader>
      <CardContent>
        {keyword.trim().length === 0 && (
          <p className="text-sm text-zinc-500">
            검색어를 입력하면 최대 {MAX_RESULTS}개의 결과를 보여드립니다.
          </p>
        )}
        {keyword.trim().length > 0 && keyword.trim().length < 2 && (
          <p className="text-sm text-zinc-500">
            최소 2글자 이상 입력하면 검색을 시작합니다.
          </p>
        )}
        {keyword.trim().length >= 2 && isFetching && (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        )}
        {keyword.trim().length >= 2 && !isFetching && list.length === 0 && (
          <p className="text-sm text-zinc-500">검색 결과가 없습니다.</p>
        )}
        <ul className="space-y-2">
          {list.map((item) => {
            const active = selectedStock?.code === item.code;
            return (
              <li key={item.code}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                    active
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                      : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{item.name}</span>
                      <span className="text-xs opacity-80">{item.code}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs opacity-80">
                      <Badge variant="outline">{item.marketName || "시장 미정"}</Badge>
                      <span>상장일 {formatDateLabel(item.regDay)}</span>
                      <span>상장주식수 {formatNumber(item.listCount)}</span>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
