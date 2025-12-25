/**
 * 동적 인사이트 훅
 *
 * API를 통해 실시간 데이터 기반 인사이트를 가져옵니다.
 */

import { useState, useEffect, useCallback } from "react";
import type { Insight } from "@/types";

interface UseDynamicInsightsOptions {
  /** 자동 갱신 여부 */
  autoRefresh?: boolean;
  /** 갱신 주기 (ms) */
  refreshInterval?: number;
  /** 조회할 종목 코드 배열 */
  codes?: string[];
}

interface UseDynamicInsightsReturn {
  /** 동적으로 생성된 인사이트 목록 */
  insights: Insight[];
  /** 로딩 상태 */
  isLoading: boolean;
  /** 에러 상태 */
  error: string | null;
  /** 마지막 생성 시각 */
  generatedAt: string | null;
  /** 수동 갱신 함수 */
  refresh: () => Promise<void>;
}

export function useDynamicInsights(options: UseDynamicInsightsOptions = {}): UseDynamicInsightsReturn {
  const { autoRefresh = false, refreshInterval = 300000, codes } = options;

  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  const fetchInsights = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const url = new URL("/api/insights/generate", window.location.origin);
      if (codes && codes.length > 0) {
        url.searchParams.set("codes", codes.join(","));
      }

      const response = await fetch(url.toString(), {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setInsights(data.insights ?? []);
      setGeneratedAt(data.generatedAt ?? null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "인사이트를 불러오지 못했습니다.";
      setError(message);
      console.error("[useDynamicInsights]", message);
    } finally {
      setIsLoading(false);
    }
  }, [codes]);

  // 초기 로드
  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  // 자동 갱신
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchInsights();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchInsights]);

  return {
    insights,
    isLoading,
    error,
    generatedAt,
    refresh: fetchInsights,
  };
}
