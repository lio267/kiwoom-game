"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { UnifiedCandleChart } from "@/components/chart/UnifiedCandleChart";
import { StockHeader } from "@/components/StockHeader";
import { TimeSelector } from "@/components/TimeSelector";
import { useCandleData } from "@/hooks/kiwoom/useCandleData";
import { usePrice } from "@/hooks/kiwoom/usePrice";
import type { ChartTimeframe, StockInfoItem, StockItem } from "@/types";
import { useStockStore } from "@/store/useStockStore";
import { useKiwoomToken } from "@/lib/kiwoom/token/client";
import { useHydrated } from "@/hooks/useHydrated";
import { AiCommentaryPanel } from "@/components/ai/AiCommentaryPanel";
import { SearchStockInput } from "@/components/SearchStockInput";
import { buildAiInsightsUrl } from "@/lib/utils";

const CHART_TIMER_DELAY_MS = 10_000;
const SNAPSHOT_TIMER_DELAY_MS = 60_000;

export default function StockDetailPage() {
  const router = useRouter();
  const { token, loading: tokenLoading } = useKiwoomToken();
  const hydrated = useHydrated();
  const queriesEnabled = Boolean(token) && !tokenLoading;
  const [chartEnabled, setChartEnabled] = useState(false);
  const [snapshotEnabled, setSnapshotEnabled] = useState(false);
  const params = useParams<{ code: string }>();
  const routeCode = params?.code ?? "";
  const stocks = useStockStore((state) => state.stocks);
  const setSelected = useStockStore((state) => state.setSelected);
  const code = useStockStore((state) => state.selectedCode);
  const name = useStockStore((state) => state.selectedName);
  const timeframe = useStockStore((state) => state.timeframe as ChartTimeframe);
  const minuteScope = useStockStore((state) => state.minuteScope);
  const setTimeframe = useStockStore((state) => state.setTimeframe);

  useEffect(() => {
    if (!routeCode) {
      return;
    }
    if (code === routeCode) {
      return;
    }
    const found =
      stocks.find((item) => item.code === routeCode) ??
      ({
        code: routeCode,
        name: routeCode,
        market: "KRX",
      } as StockItem);
    setSelected(found);
  }, [routeCode, stocks, setSelected, code]);

  const activeCode = routeCode || code;

  useEffect(() => {
    if (!queriesEnabled) {
      return;
    }
    const chartTimer = setTimeout(() => setChartEnabled(true), CHART_TIMER_DELAY_MS);
    const snapshotTimer = setTimeout(
      () => setSnapshotEnabled(true),
      SNAPSHOT_TIMER_DELAY_MS
    );
    return () => {
      clearTimeout(chartTimer);
      clearTimeout(snapshotTimer);
      setChartEnabled(false);
      setSnapshotEnabled(false);
    };
  }, [queriesEnabled, activeCode]);

  const { data: candles } = useCandleData({
    stockCode: activeCode,
    timeframe,
    minuteScope,
    enabled: chartEnabled,
  });

  const { data: snapshot } = usePrice({
    code: activeCode,
    enabled: snapshotEnabled,
    tokenReady: queriesEnabled,
    refetchInterval: 120_000,
  });

  const volume = useMemo(() => {
    if (snapshot) {
      return snapshot.volume;
    }
    const last = candles.at(-1);
    return last?.volume ?? 0;
  }, [snapshot, candles]);

  const tokenPending = !hydrated || tokenLoading;
  const chartReady = chartEnabled && queriesEnabled;
  const handleSearchSelect = useCallback(
    (nextCode: string, stock: StockInfoItem) => {
      if (!nextCode) {
        return;
      }
      // AI 인사이트 페이지로 이동
      router.push(buildAiInsightsUrl({
        code: stock.code,
        name: stock.name,
        market: stock.marketName || stock.marketCode || "거래소",
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router]
  );

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
        <div className="w-full">
          <SearchStockInput
            onSelect={handleSearchSelect}
            placeholder="다른 종목을 검색하세요"
            className="w-full shadow-sm"
          />
        </div>
        <StockHeader
          code={activeCode}
          name={snapshot?.name ?? name}
          basePrice={snapshot?.currentPrice ?? candles.at(-1)?.close}
          previousClose={snapshot?.previousClose ?? candles.at(-2)?.close}
          volume={volume}
        />
        <section className="rounded-2xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              봉차트
            </h2>
            <TimeSelector value={timeframe} onChange={setTimeframe} />
          </div>
          {tokenPending ? (
            <div className="flex h-80 items-center justify-center text-sm text-zinc-500">
              토큰을 준비 중입니다...
            </div>
          ) : (
            <UnifiedCandleChart
              stockCode={activeCode}
              timeframe={timeframe}
              minuteScope={minuteScope}
              enabled={chartReady}
            />
          )}
        </section>
        <section>
          <AiCommentaryPanel code={activeCode} name={snapshot?.name ?? name} />
        </section>
      </main>
    </div>
  );
}
