"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { StockItem } from "@/types";
import { useStockStore } from "@/store/useStockStore";
import { useKiwoomToken } from "@/lib/kiwoom/token/client";
import { useHydrated } from "@/hooks/useHydrated";
import { useStockList } from "@/hooks/kiwoom/useStockList";
import { buildAiInsightsUrl } from "@/lib/utils";

const MAX_RESULTS = 8;

export function StockSearch() {
  const router = useRouter();
  const { token, loading: tokenLoading } = useKiwoomToken();
  const hydrated = useHydrated();
  const setStocks = useStockStore((state) => state.setStocks);
  const stocks = useStockStore((state) => state.stocks);
  const setSelected = useStockStore((state) => state.setSelected);
  const selectedCode = useStockStore((state) => state.selectedCode);
  const [keyword, setKeyword] = useState("");
  const tokenReady = Boolean(token) && hydrated;
  const {
    data: fetchedStocks,
    isLoading: listLoading,
    isFetching: listFetching,
  } = useStockList({ tokenReady });

  useEffect(() => {
    if (!fetchedStocks) {
      return;
    }
    // Prevent infinite loop if stocks are already set to the same reference
    if (stocks === fetchedStocks) {
      return;
    }
    // Also check if content is same (optimization)
    if (stocks.length > 0 && stocks.length === fetchedStocks.length && stocks[0].code === fetchedStocks[0].code) {
       return;
    }
    setStocks(fetchedStocks);
  }, [fetchedStocks, setStocks, stocks]);

  const filtered = useMemo(() => {
    if (!keyword.trim()) {
      return stocks.slice(0, MAX_RESULTS);
    }

    const lower = keyword.toLowerCase();
    return stocks
      .filter(
        (item) =>
          item.code.toLowerCase().includes(lower) ||
          item.name.toLowerCase().includes(lower)
      )
      .slice(0, MAX_RESULTS);
  }, [keyword, stocks]);

  const handleSelect = (item: StockItem) => {
    setSelected(item);
    // AI 인사이트 페이지로 이동
    router.push(buildAiInsightsUrl({
      code: item.code,
      name: item.name,
      market: "거래소",
    }));
  };

  if (!hydrated) {
    return (
      <div className="space-y-3">
        <div className="h-10 w-full rounded-xl bg-zinc-100 dark:bg-zinc-800" />
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: MAX_RESULTS }).map((_, index) => (
            <div
              key={index}
              className="h-12 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <input
        id="stock-search"
        name="stock-search"
        type="text"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="종목명 또는 코드를 검색하세요"
        className="w-full rounded-xl border border-zinc-200 px-4 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
      />
      <ul className="grid gap-2 sm:grid-cols-2">
        {(tokenLoading || listLoading || listFetching) && (
          <li className="text-sm text-zinc-500">토큰을 준비 중입니다...</li>
        )}
        {filtered.map((item) => {
          const isActive = item.code === selectedCode;
          return (
            <li key={item.code}>
              <button
                type="button"
                onClick={() => handleSelect(item)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
                  isActive
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                    : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500"
                }`}
              >
                <span>{item.name}</span>
                <span className="text-xs text-zinc-500">{item.code}</span>
              </button>
            </li>
          );
        })}
        {filtered.length === 0 && !tokenLoading && (
          <li className="text-sm text-zinc-500">검색 결과가 없습니다.</li>
        )}
      </ul>
    </div>
  );
}
