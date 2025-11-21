"use client";

import { useQuery } from "@tanstack/react-query";
import type { CompareStockItem } from "@/store/useCompareStore";

type CompareStocksResponse = {
  data: CompareStockItem[];
};

export function useCompareStocks() {
  return useQuery({
    queryKey: ["compare-stocks"],
    queryFn: async (): Promise<CompareStockItem[]> => {
      const response = await fetch("/api/compare/stocks", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("종목 목록을 불러오지 못했습니다.");
      }
      const payload = (await response.json()) as CompareStocksResponse;
      return payload.data;
    },
    staleTime: 1000 * 60 * 10,
  });
}
