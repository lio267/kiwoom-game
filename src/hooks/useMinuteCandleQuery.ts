"use client";

import { useQuery } from "@tanstack/react-query";
import { Candle, fetchMinuteCandles } from "@/lib/kiwoom/chart";

export type MinuteScope =
  | "1"
  | "3"
  | "5"
  | "10"
  | "15"
  | "30"
  | "45"
  | "60";

interface UseMinuteCandleQueryOptions {
  stockCode: string | null;
  ticScope?: MinuteScope;
  enabled?: boolean;
  adjustType?: "0" | "1";
}

export function useMinuteCandleQuery({
  stockCode,
  ticScope = "1",
  enabled = true,
  adjustType = "1",
}: UseMinuteCandleQueryOptions) {
  return useQuery<Candle[]>({
    queryKey: ["minute-candles", stockCode, ticScope, adjustType],
    enabled: Boolean(stockCode) && enabled,
    queryFn: () => fetchMinuteCandles(stockCode as string, ticScope, adjustType),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
