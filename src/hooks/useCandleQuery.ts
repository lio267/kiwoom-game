import { useQuery } from "@tanstack/react-query";
import { fetchCandleSeries } from "@/lib/kiwoom-rest";
import { Timeframe } from "@/lib/type/stock";

interface UseCandleQueryOptions {
  code: string;
  timeframe: Timeframe;
  enabled?: boolean;
}

export function useCandleQuery({
  code,
  timeframe,
  enabled = true,
}: UseCandleQueryOptions) {
  return useQuery({
    queryKey: ["candles", code, timeframe],
    queryFn: () => fetchCandleSeries(code, timeframe),
    enabled: Boolean(code) && enabled,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(10_000, 2_000 * (attempt + 1)),
  });
}
