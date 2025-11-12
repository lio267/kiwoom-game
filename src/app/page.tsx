"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { StockHeader } from "@/components/StockHeader";
import { StockSearch } from "@/components/StockSearch";
import { TimeSelector } from "@/components/TimeSelector";
import { UnifiedCandleChart } from "@/components/chart/UnifiedCandleChart";
import { useCandleData } from "@/hooks/useCandleData";
import { getStockSnapshot } from "@/lib/kiwoom-rest";
import { useStockStore } from "@/store/useStockStore";
import { useKiwoomToken } from "@/hooks/useKiwoomToken";
import { useHydrated } from "@/hooks/useHydrated";
import type { ChartTimeframe } from "@/types/chart";

export default function HomePage() {
  const { token, loading: tokenLoading } = useKiwoomToken();
  const hydrated = useHydrated();
  const queriesEnabled = Boolean(token) && !tokenLoading;
  const [chartEnabled, setChartEnabled] = useState(false);
  const [snapshotEnabled, setSnapshotEnabled] = useState(false);
  const code = useStockStore((state) => state.selectedCode);
  const name = useStockStore((state) => state.selectedName);
  const timeframe = useStockStore((state) => state.timeframe as ChartTimeframe);
  const minuteScope = useStockStore((state) => state.minuteScope);
  const setTimeframe = useStockStore((state) => state.setTimeframe);

  useEffect(() => {
    if (!queriesEnabled) {
      return;
    }
    const chartTimer = setTimeout(() => setChartEnabled(true), 200);
    const snapshotTimer = setTimeout(() => setSnapshotEnabled(true), 800);

    return () => {
      clearTimeout(chartTimer);
      clearTimeout(snapshotTimer);
      setChartEnabled(false);
      setSnapshotEnabled(false);
    };
  }, [queriesEnabled]);

  const { data: candles = [] } = useCandleData({
    stockCode: code,
    timeframe,
    minuteScope,
    enabled: chartEnabled,
  });

  const { data: snapshot } = useQuery({
    queryKey: ["snapshot", code],
    queryFn: () => getStockSnapshot(code),
    enabled: Boolean(code) && snapshotEnabled,
    refetchInterval: snapshotEnabled ? 120_000 : false,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(15_000, 5_000 * (attempt + 1)),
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

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <StockSearch />
      <StockHeader
        code={code}
        name={name}
        basePrice={snapshot?.currentPrice ?? candles.at(-1)?.close}
        previousClose={snapshot?.previousClose ?? candles.at(-2)?.close}
        volume={volume}
      />
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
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
            stockCode={code}
            timeframe={timeframe}
            minuteScope={minuteScope}
            enabled={chartReady}
          />
        )}
      </section>
    </main>
  );
}
