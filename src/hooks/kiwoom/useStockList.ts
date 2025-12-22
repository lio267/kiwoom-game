"use client";

import { useQuery } from "@tanstack/react-query";
import type { StockItem } from "@/types";

type UseStockListOptions = {
  enabled?: boolean;
  tokenReady?: boolean;
};

// 서버 API 응답 타입
interface StockListApiResponse {
  results: StockItem[];
  message?: string;
  error?: string;
}

/**
 * 서버 API를 통해 종목 리스트 조회
 * - 브라우저 → /api/stocks/list → 서버 → Kiwoom API
 * - Kiwoom API 직접 호출 금지 (EIP 인증 이슈)
 */
async function fetchStockListFromServer(): Promise<StockItem[]> {
  const response = await fetch("/api/stocks/list", {
    headers: {
      "x-request-id": `stocklist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as StockListApiResponse;
    throw new Error(errorData.message || `Stock list API error: ${response.status}`);
  }

  const data = await response.json() as StockListApiResponse;
  return data.results ?? [];
}

export function useStockList({
  enabled = true,
  tokenReady = true,
}: UseStockListOptions = {}) {
  const canFetch = enabled && tokenReady;

  return useQuery({
    queryKey: ["stock-list"],
    queryFn: fetchStockListFromServer,
    enabled: canFetch,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(15_000, 5_000 * (attempt + 1)),
  });
}
