"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDailyCandles, Candle } from "@/lib/kiwoom/chart";

interface DailyCandleOptions {
  enabled?: boolean;
  baseDate?: string;
  adjustType?: "0" | "1";
}

export function useDailyCandleQuery(
  stockCode: string | null,
  { enabled = true, baseDate, adjustType = "1" }: DailyCandleOptions = {}
) {
  return useQuery<Candle[]>({
    queryKey: ["daily-candles", stockCode, baseDate, adjustType],
    queryFn: () =>
      fetchDailyCandles(stockCode as string, baseDate, adjustType),
    enabled: Boolean(stockCode) && enabled,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
