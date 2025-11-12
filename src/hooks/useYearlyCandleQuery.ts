"use client";

import { useQuery } from "@tanstack/react-query";
import { Candle, fetchYearlyCandles } from "@/lib/kiwoom/chart";

interface UseYearlyCandleQueryOptions {
  stockCode: string | null;
  enabled?: boolean;
  baseDate?: string;
  adjustType?: "0" | "1";
}

export function useYearlyCandleQuery({
  stockCode,
  enabled = true,
  baseDate,
  adjustType = "1",
}: UseYearlyCandleQueryOptions) {
  return useQuery<Candle[]>({
    queryKey: ["yearly-candles", stockCode, baseDate, adjustType],
    enabled: Boolean(stockCode) && enabled,
    queryFn: () =>
      fetchYearlyCandles(stockCode as string, baseDate, adjustType),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
