"use client";

import { useQuery } from "@tanstack/react-query";
import { Candle, fetchMonthlyCandles } from "@/lib/kiwoom/chart";

interface UseMonthlyCandleQueryOptions {
  stockCode: string | null;
  enabled?: boolean;
  baseDate?: string;
  adjustType?: "0" | "1";
}

export function useMonthlyCandleQuery({
  stockCode,
  enabled = true,
  baseDate,
  adjustType = "1",
}: UseMonthlyCandleQueryOptions) {
  return useQuery<Candle[]>({
    queryKey: ["monthly-candles", stockCode, baseDate, adjustType],
    enabled: Boolean(stockCode) && enabled,
    queryFn: () =>
      fetchMonthlyCandles(stockCode as string, baseDate, adjustType),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
