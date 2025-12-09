"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { StockInfoItem } from "@/types";
import { SearchStockInput } from "@/components/SearchStockInput";
import { Button } from "@/components/ui/button";
import { AiCommentaryPanel } from "@/components/ai/AiCommentaryPanel";
import { StockChartPanel } from "@/components/stock/StockChartPanel";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { StockPriceSummary } from "@/components/stock/StockPriceSummary";
import { useStockSnapshot } from "@/hooks/useStockSnapshot";

type StockOption = {
  code: string;
  name: string;
  market: string;
};

const POPULAR_STOCKS: StockOption[] = [
  { code: "005930", name: "삼성전자", market: "KOSPI" },
  { code: "000660", name: "SK하이닉스", market: "KOSPI" },
  { code: "035420", name: "NAVER", market: "KOSPI" },
  { code: "035720", name: "카카오", market: "KOSPI" },
  { code: "373220", name: "LG에너지솔루션", market: "KOSPI" },
];

export function AiInsightsClientPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedStock, setSelectedStock] = useState<StockOption | null>(null);
  const setSelectedStockStore = useSelectedStockStore(
    (state) => state.setSelectedStock
  );
  const selectedCode = selectedStock?.code ?? undefined;
  const priceSnapshotQuery = useStockSnapshot(selectedCode, {
    enabled: Boolean(selectedCode),
  });

  const updateSelectedStock = useCallback(
    (stock: StockOption) => {
      setSelectedStock(stock);
      const stockPayload: StockInfoItem = {
        code: stock.code,
        name: stock.name,
        marketName: stock.market,
        marketCode: stock.market,
        lastPrice: "",
        regDay: "",
        listCount: "",
        auditInfo: "",
        state: "",
        orderWarning: "",
        nxtEnable: "",
      };
      setSelectedStockStore(stockPayload);
      const params = new URLSearchParams();
      params.set("code", stock.code);
      params.set("name", stock.name);
      if (stock.market) {
        params.set("market", stock.market);
      }
      router.push(`/ai-insights?${params.toString()}`, { scroll: false });
    },
    [router, setSelectedStockStore]
  );

  useEffect(() => {
    if (!searchParams) {
      return;
    }
    const codeParam = searchParams.get("code");
    const nameParam = searchParams.get("name");
    if (codeParam && nameParam) {
      const marketParam = searchParams.get("market") ?? "UNKNOWN";
      startTransition(() => {
        setSelectedStock({ code: codeParam, name: nameParam, market: marketParam });
        const stockPayload: StockInfoItem = {
          code: codeParam,
          name: nameParam,
          marketName: marketParam,
          marketCode: marketParam,
          lastPrice: "",
          regDay: "",
          listCount: "",
          auditInfo: "",
          state: "",
          orderWarning: "",
          nxtEnable: "",
        };
        setSelectedStockStore(stockPayload);
      });
    } else {
      startTransition(() => {
        setSelectedStock(null);
        setSelectedStockStore(null);
      });
    }
  }, [searchParams, setSelectedStockStore]);

  const handleSearchSelect = useCallback(
    (_code: string, stock: StockInfoItem) => {
      updateSelectedStock({
        code: stock.code,
        name: stock.name,
        market: stock.marketName ?? stock.marketCode ?? "UNKNOWN",
      });
    },
    [updateSelectedStock]
  );

  const handlePopularSelect = useCallback(
    (stock: StockOption) => updateSelectedStock(stock),
    [updateSelectedStock]
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-16 sm:py-24">
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          AI 차트 코멘터리
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          기술적 지표, 수급, 뉴스 데이터를 종합하여 AI가 분석한 차트 해설을 확인해보세요.
          복잡한 차트를 알기 쉽게 설명해드립니다.
        </p>
      </div>

      <div className="mx-auto w-full max-w-lg">
        <SearchStockInput
          onSelect={handleSearchSelect}
          placeholder="분석할 종목을 검색하세요 (예: 삼성전자)"
          className="shadow-lg"
        />
      </div>

      <div className="mt-4">
        <p className="mb-4 text-center text-sm font-medium text-zinc-500">
          인기 종목 바로가기
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {POPULAR_STOCKS.map((stock) => (
            <Button
              key={stock.code}
              variant="outline"
              onClick={() => handlePopularSelect(stock)}
              className="rounded-full"
            >
              {stock.name}
            </Button>
          ))}
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-dashed border-zinc-200 bg-white/50 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        {selectedStock ? (
          <div className="space-y-4 text-center sm:text-left">
            <p className="text-xs uppercase tracking-wide text-blue-600 dark:text-blue-300">
              선택된 종목
            </p>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
              <span className="text-2xl font-semibold text-zinc-900 dark:text-white">
                {selectedStock.name}
              </span>
              <span className="text-sm font-mono text-zinc-500 dark:text-zinc-400">
                {selectedStock.code}
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              시장: {selectedStock.market}
            </p>
            <div className="rounded-2xl border border-zinc-100 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <StockPriceSummary snapshotQuery={priceSnapshotQuery} />
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
            종목을 검색하거나 선택하면 이 영역에서 AI 차트 코멘터리를 확인할 수 있습니다.
          </p>
        )}
      </section>

      <section>
        {selectedStock ? (
          <StockChartPanel />
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-white/60 p-8 text-center text-sm text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            종목을 선택하면 실시간 차트를 확인할 수 있습니다.
          </div>
        )}
      </section>

      <section>
        {selectedStock ? (
          <AiCommentaryPanel code={selectedStock.code} name={selectedStock.name} />
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-white/60 p-8 text-center text-sm text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            종목을 선택하면 AI가 기술적 분석, 수급, 뉴스 요약을 한 번에 보여드립니다.
          </div>
        )}
      </section>

      <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-white/60 p-4 text-sm text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <p className="flex items-center gap-2 font-medium">
          <span role="img" aria-hidden>
            📊
          </span>
          분석 정보 안내
        </p>
        <p className="mt-2 leading-relaxed">
          이 페이지의 AI 해설은 가격 지표(현재가, 이동평균선, RSI, MACD, 거래량 변화),
          외국인·기관 5일 순매수 데이터, 최신 뉴스 3건을 바탕으로 생성됩니다.
        </p>
      </div>
    </main>
  );
}
