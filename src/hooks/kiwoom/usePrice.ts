"use client";

import { useQuery } from "@tanstack/react-query";
import type { StockSnapshot } from "@/types";

type UsePriceOptions = {
  code?: string | null;
  enabled?: boolean;
  tokenReady?: boolean;
  refetchInterval?: number | false;
};

// 서버 API 응답 타입 (route.ts의 응답 형식)
interface QuoteApiResponse {
  code: string;
  name: string;
  price: number;        // 서버에서는 price로 반환
  volume: number;
  change: number;
  changeRate: number;
  previousClose: number;
  per?: number;
  eps?: number;
  pbr?: number;
  roe?: number;
  bps?: number;
  marketCap?: number;
  time?: string;
  message?: string;     // 에러 시
}

/**
 * 서버 API를 통해 시세 조회
 * - 브라우저 → /api/kiwoom/quote/[code] → 서버 → Kiwoom API
 * - Kiwoom API 직접 호출 금지 (EIP 인증 이슈)
 */
async function fetchQuoteFromServer(code: string): Promise<StockSnapshot> {
  const response = await fetch(`/api/kiwoom/quote/${code}`, {
    headers: {
      "x-request-id": `price-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as QuoteApiResponse;
    throw new Error(errorData.message || `Quote API error: ${response.status}`);
  }

  const data = await response.json() as QuoteApiResponse;

  // 서버 응답을 StockSnapshot 타입으로 매핑
  return {
    code: data.code,
    name: data.name,
    currentPrice: data.price,  // price → currentPrice
    previousClose: data.previousClose,
    change: data.change,
    changeRate: data.changeRate,
    volume: data.volume,
    per: data.per,
    eps: data.eps,
    pbr: data.pbr,
    roe: data.roe,
    bps: data.bps,
    marketCap: data.marketCap,
  };
}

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
      // 서버 API 경유로 조회 (Kiwoom 직접 호출 금지)
      return fetchQuoteFromServer(code);
    },
    enabled: canFetch,
    refetchInterval: canFetch ? refetchInterval : false,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(15_000, 5_000 * (attempt + 1)),
  });
}
