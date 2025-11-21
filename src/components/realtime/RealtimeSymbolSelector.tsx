"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useStockSearch } from "@/hooks/useStockSearch";
import { useRealtimeStore } from "@/store/realtimeStore";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";

const MAX_RESULTS = 10;

export function RealtimeSymbolSelector() {
  const [keyword, setKeyword] = useState("");
  const debounced = useDebouncedValue(keyword, 300);
  const targetStock = useRealtimeStore((state) => state.targetStock);
  const setTargetStock = useRealtimeStore((state) => state.setTargetStock);
  const { data: results = [], isFetching } = useStockSearch(debounced);

  const list = useMemo(() => {
    if (!Array.isArray(results)) {
      return [];
    }
    return results.slice(0, MAX_RESULTS);
  }, [results]);

  const handleSelect = (item: StockInfoItem) => {
    setTargetStock({
      code: item.code,
      name: item.name,
      marketName: item.marketName,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>실시간 대상 종목</CardTitle>
        <CardDescription>
          자동 새로고침으로 살펴볼 종목을 선택하세요. 현재 선택:
          {targetStock ? (
            <span className="ml-2 font-semibold text-zinc-900 dark:text-zinc-100">
              {targetStock.name} ({targetStock.code})
            </span>
          ) : (
            <span className="ml-2 text-zinc-500">없음</span>
          )}
        </CardDescription>
        <Input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="실시간 구독할 종목명 또는 코드"
        />
      </CardHeader>
      <CardContent>
        {isFetching ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={`selector-skeleton-${index}`} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <ul className="space-y-2">
            {list.map((item) => {
              const active = targetStock?.code === item.code;
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                        : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs opacity-80">{item.code}</p>
                    </div>
                    <Badge variant="outline">{item.marketName || "시장"}</Badge>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
