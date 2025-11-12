"use client";

import { useQuery } from "@tanstack/react-query";
import { Candle, fetchWeeklyCandles } from "@/lib/kiwoom/chart";

interface WeeklyCandleOptions {
  enabled?: boolean;
  baseDate?: string;
  adjustType?: "0" | "1";
}

export function useWeeklyCandleQuery(
  stockCode: string | null,
  { enabled = true, baseDate, adjustType = "1" }: WeeklyCandleOptions = {}
) {
  return useQuery<Candle[]>({
    queryKey: ["weekly-candles", stockCode, baseDate, adjustType],
    queryFn: () =>
      fetchWeeklyCandles(stockCode as string, baseDate, adjustType),
    enabled: Boolean(stockCode) && enabled,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
