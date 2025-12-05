"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { RecommendedStock } from "@/types/compare";

type UseRecommendedStocksOptions = {
  limit?: number;
  exclude?: string[];
  refetchInterval?: number | false;
};

type RecommendedResponse = {
  data: RecommendedStock[];
};

export function useRecommendedStocks({
  limit = 6,
  exclude = [],
  refetchInterval = 60_000,
}: UseRecommendedStocksOptions = {}) {
  const excludeKey = useMemo(() => {
    return Array.from(new Set(exclude))
      .filter(Boolean)
      .sort()
      .join(",");
  }, [exclude]);

  return useQuery<RecommendedStock[]>({
    queryKey: ["compare", "recommended", limit, excludeKey],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (limit > 0) {
        params.set("limit", limit.toString());
      }
      if (excludeKey) {
        params.set("exclude", excludeKey);
      }
      const query = params.toString();
      const url = `/api/compare/recommended${query ? `?${query}` : ""}`;
      const response = await fetch(url, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("추천 종목을 불러오지 못했습니다.");
      }
      const payload = (await response.json()) as RecommendedResponse;
      return payload.data;
    },
    refetchInterval,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    staleTime: 0,
  });
}
