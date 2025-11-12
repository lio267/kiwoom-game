"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CandleChart } from "@/components/Chart";
import { StockHeader } from "@/components/StockHeader";
import { StockSearch } from "@/components/StockSearch";
import { TimeSelector } from "@/components/TimeSelector";
import { DailyCandleChart } from "@/components/chart/DailyCandleChart";
import { WeeklyCandleChart } from "@/components/chart/WeeklyCandleChart";
import { MonthlyCandleChart } from "@/components/chart/MonthlyCandleChart";
import { YearlyCandleChart } from "@/components/chart/YearlyCandleChart";
import { MinuteCandleChart } from "@/components/chart/MinuteCandleChart";
import { useCandleQuery } from "@/hooks/useCandleQuery";
import { getStockSnapshot } from "@/lib/kiwoom-rest";
import { useStockStore } from "@/store/useStockStore";
import { useKiwoomToken } from "@/hooks/useKiwoomToken";
import { useHydrated } from "@/hooks/useHydrated";

export default function HomePage() {
  const { token, loading: tokenLoading } = useKiwoomToken();
  const hydrated = useHydrated();
  const queriesEnabled = Boolean(token) && !tokenLoading;
  const [chartEnabled, setChartEnabled] = useState(false);
  const [snapshotEnabled, setSnapshotEnabled] = useState(false);
  const code = useStockStore((state) => state.selectedCode);
  const name = useStockStore((state) => state.selectedName);
  const timeframe = useStockStore((state) => state.timeframe);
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

  const { data: candles = [], isLoading: candleLoading } = useCandleQuery({
    code,
    timeframe,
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
  const isDailyView = timeframe === "DAY";
  const isWeeklyView = timeframe === "WEEK";
  const isMonthlyView = timeframe === "MONTH";
  const isYearlyView = timeframe === "YEAR";
  const isMinuteView = timeframe === "MINUTE";
  const chartReady = chartEnabled && queriesEnabled;
  const chartPending = !tokenPending && (!chartReady || candleLoading);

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
        ) : isDailyView ? (
          <DailyCandleChart stockCode={code} enabled={chartReady} />
        ) : isWeeklyView ? (
          <WeeklyCandleChart stockCode={code} enabled={chartReady} />
        ) : isMonthlyView ? (
          <MonthlyCandleChart stockCode={code} enabled={chartReady} />
        ) : isYearlyView ? (
          <YearlyCandleChart stockCode={code} enabled={chartReady} />
        ) : isMinuteView ? (
          <MinuteCandleChart stockCode={code} enabled={chartReady} />
        ) : chartPending ? (
          <div className="flex h-80 items-center justify-center text-sm text-zinc-500">
            차트 데이터를 불러오는 중입니다...
          </div>
        ) : (
          <CandleChart data={candles} />
        )}
      </section>
    </main>
  );
}
