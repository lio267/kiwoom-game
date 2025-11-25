"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Candle,
  fetchDailyCandles,
  fetchMinuteCandles,
  fetchMonthlyCandles,
  fetchWeeklyCandles,
  fetchYearlyCandles,
} from "@/lib/kiwoom/chart";
import type { ChartTimeframe, MinuteScope } from "@/types/chart";

interface UseCandleDataProps {
  timeframe: ChartTimeframe;
  stockCode: string | null;
  minuteScope?: MinuteScope;
  enabled?: boolean;
  tokenReady?: boolean;
}

const buildChartTerm = (
  timeframe: ChartTimeframe,
  minuteScope: MinuteScope
) => {
  if (timeframe === "MINUTE") {
    return `MINUTE-${minuteScope}`;
  }
  return timeframe;
};

export const getChartQueryKey = (
  stockCode: string | null,
  timeframe: ChartTimeframe,
  minuteScope: MinuteScope
) => ["chart", stockCode ?? null, buildChartTerm(timeframe, minuteScope)] as const;

const STALE_TIME_MS = 1_000 * 60 * 5;
const CACHE_TIME_MS = 1_000 * 60 * 10;

export function useCandleData({
  timeframe,
  stockCode,
  minuteScope = "1",
  enabled = true,
  tokenReady = true,
}: UseCandleDataProps) {
  const canFetch = Boolean(stockCode) && enabled && tokenReady;

  return useQuery<Candle[]>({
    queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
    enabled: canFetch,
    queryFn: () => {
      if (!stockCode) {
        throw new Error("stockCode is required");
      }
      switch (timeframe) {
        case "MINUTE":
          return fetchMinuteCandles(stockCode, minuteScope);
        case "DAY":
          return fetchDailyCandles(stockCode);
        case "WEEK":
          return fetchWeeklyCandles(stockCode);
        case "MONTH":
          return fetchMonthlyCandles(stockCode);
        case "YEAR":
          return fetchYearlyCandles(stockCode);
        default:
          return [];
      }
    },
    staleTime: STALE_TIME_MS,
    cacheTime: CACHE_TIME_MS,
    refetchInterval: false,
    refetchOnWindowFocus: false,
  });
}
