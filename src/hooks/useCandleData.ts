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
}

export function useCandleData({
  timeframe,
  stockCode,
  minuteScope = "1",
  enabled = true,
}: UseCandleDataProps) {
  return useQuery<Candle[]>({
    queryKey: ["candles", timeframe, stockCode, minuteScope],
    enabled: Boolean(stockCode) && enabled,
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
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}
