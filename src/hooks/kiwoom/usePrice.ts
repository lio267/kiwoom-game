"use client";

import { useQuery } from "@tanstack/react-query";
import { getStockSnapshot } from "@/lib/api/quote";
import type { StockSnapshot } from "@/types";

type UsePriceOptions = {
  code?: string | null;
  enabled?: boolean;
  tokenReady?: boolean;
  refetchInterval?: number | false;
};

export function usePrice({
  code,
  enabled = true,
  tokenReady = true,
  refetchInterval = 120_000,
}: UsePriceOptions) {
  const canFetch = Boolean(code) && enabled && tokenReady;

  return useQuery<StockSnapshot>({
    queryKey: ["snapshot", code],
    queryFn: () => {
      if (!code) {
        throw new Error("code is required");
      }
      return getStockSnapshot(code);
    },
    enabled: canFetch,
    refetchInterval: canFetch ? refetchInterval : false,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(15_000, 5_000 * (attempt + 1)),
  });
}
