"use client";

/**
 * 개선된 차트 데이터 훅
 *
 * 기존 useCandleData 대비 개선점:
 * 1. chart-service 통합 (서킷브레이커, 캐시, stale fallback)
 * 2. 서버 retryAfterMs 반영
 * 3. 프론트 재시도 제한 (무한 재시도 방지)
 * 4. 일봉 기본 로딩 (분봉은 명시적 요청 시에만)
 * 5. 에러/stale 상태 상세 제공
 * 6. AbortController 연동 (종목/타임프레임 변경 시 이전 요청 취소)
 */

import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChartApiResponse, ChartError } from "@/lib/chart/chart-types";
import type { Candle, ChartTimeframe, MinuteScope } from "@/types";

// ─────────────────────────────────────────────────────────────
// API Route를 통한 차트 데이터 조회 (Singleflight 보장)
// ─────────────────────────────────────────────────────────────

async function fetchChartFromAPI(
  stockCode: string,
  timeframe: ChartTimeframe,
  minuteScope?: MinuteScope,
  limit = 200,
  signal?: AbortSignal
): Promise<ChartApiResponse> {
  const params = new URLSearchParams({
    timeframe,
    limit: String(limit),
  });

  if (timeframe === "MINUTE" && minuteScope) {
    params.set("minuteScope", minuteScope);
  }

  const response = await fetch(`/api/chart/${stockCode}?${params}`, {
    signal,
    headers: {
      "Accept": "application/json",
    },
  });

  if (!response.ok && response.status !== 429 && response.status !== 503) {
    throw new Error(`Chart API error: ${response.status}`);
  }

  return response.json();
}

// ─────────────────────────────────────────────────────────────
// 타입 정의
// ─────────────────────────────────────────────────────────────

export interface UseChartDataProps {
  /** 종목 코드 */
  stockCode: string | null;
  /** 타임프레임 (기본: DAY) */
  timeframe?: ChartTimeframe;
  /** 분봉 스코프 (분봉인 경우) */
  minuteScope?: MinuteScope;
  /** 활성화 여부 */
  enabled?: boolean;
  /** 캔들 제한 수 */
  limit?: number;
  /** 폴링 간격 (ms, 0이면 비활성화) */
  pollingInterval?: number;
}

export interface UseChartDataResult {
  /** 캔들 데이터 */
  data: Candle[];
  /** 로딩 중 여부 */
  isLoading: boolean;
  /** 백그라운드 fetching 여부 */
  isFetching: boolean;
  /** 에러 발생 여부 */
  isError: boolean;
  /** stale 데이터 여부 */
  isStale: boolean;
  /** 에러 정보 */
  error: ChartError | null;
  /** 캐시된 시점 (ISO string) */
  cachedAt: string | null;
  /** 데이터 소스 */
  source: "fresh" | "cache" | "stale_fallback" | null;
  /** 다음 재시도까지 남은 시간 (ms) */
  retryAfterMs: number | null;
  /** 쿨다운 종료 시점 (ISO string) */
  cooldownUntil: string | null;
  /** 수동 재시도 */
  refetch: () => void;
  /** 분봉으로 전환 가능 여부 */
  canSwitchToMinute: boolean;
}

// ─────────────────────────────────────────────────────────────
// 쿼리 키 빌더
// ─────────────────────────────────────────────────────────────

export function getChartQueryKey(
  stockCode: string | null,
  timeframe: ChartTimeframe,
  minuteScope?: MinuteScope
) {
  const term = timeframe === "MINUTE" ? `MINUTE-${minuteScope ?? "1"}` : timeframe;
  return ["chart-v2", stockCode ?? null, term] as const;
}

// ─────────────────────────────────────────────────────────────
// 훅 구현
// ─────────────────────────────────────────────────────────────

export function useChartData({
  stockCode,
  timeframe = "DAY", // 기본값: 일봉 (요청량 감소)
  minuteScope = "1",
  enabled = true,
  limit = 200,
  pollingInterval = 0, // 기본: 폴링 비활성화
}: UseChartDataProps): UseChartDataResult {
  const queryClient = useQueryClient();
  const [retryAfterMs, setRetryAfterMs] = useState<number | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<string | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 쿼리 활성화 조건
  const canFetch = Boolean(stockCode) && enabled && !retryAfterMs;

  // React Query with abort signal
  const query = useQuery<ChartApiResponse>({
    queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
    enabled: canFetch,
    queryFn: async ({ signal }) => {
      if (!stockCode) {
        throw new Error("stockCode is required");
      }

      const startTime = Date.now();

      // API Route를 통해 요청 (abort signal 전달)
      const response = await fetchChartFromAPI(
        stockCode,
        timeframe,
        timeframe === "MINUTE" ? minuteScope : undefined,
        limit,
        signal
      );

      const durationMs = Date.now() - startTime;

      // 로그: 결과 추적
      if (response.error) {
        console.log(`[useChartData] ${stockCode}/${timeframe}: ${response.error.code} (${durationMs}ms)`);

        // ABORTED 에러는 정상적인 취소이므로 특별 처리 안 함
        if (response.error.code === "ABORTED") {
          // 취소된 요청은 조용히 무시
          return response;
        }

        // retryAfterMs 설정
        if (response.error.retryAfterMs) {
          setRetryAfterMs(response.error.retryAfterMs);
          setCooldownUntil(response.error.cooldownUntil ?? null);
        }
      } else {
        console.log(`[useChartData] ${stockCode}/${timeframe}: success (${durationMs}ms, ${response.meta.source})`);
      }

      return response;
    },
    staleTime: 30_000, // 30초
    gcTime: 5 * 60_000, // 5분
    refetchInterval: pollingInterval > 0 ? pollingInterval : false,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      // Abort 에러는 재시도 안 함
      if (error instanceof Error && error.name === "AbortError") {
        return false;
      }
      // 프론트 재시도 제한: 최대 2회
      if (failureCount >= 2) return false;
      // retryAfterMs가 설정되어 있으면 프론트 재시도 하지 않음
      if (retryAfterMs) return false;
      return true;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  // retryAfterMs 카운트다운
  useEffect(() => {
    if (!retryAfterMs) return;

    retryTimeoutRef.current = setTimeout(() => {
      setRetryAfterMs(null);
      setCooldownUntil(null);
      // 자동 재시도
      queryClient.invalidateQueries({
        queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
      });
    }, retryAfterMs);

    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [retryAfterMs, stockCode, timeframe, minuteScope, queryClient]);

  // 수동 재시도
  const refetch = useCallback(() => {
    setRetryAfterMs(null);
    setCooldownUntil(null);
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }
    queryClient.invalidateQueries({
      queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
    });
  }, [stockCode, timeframe, minuteScope, queryClient]);

  // 결과 추출
  const response = query.data;
  const data = response?.data ?? [];
  const isStale = response?.meta.isStale ?? false;
  const error = response?.error ?? null;
  const cachedAt = response?.meta.cachedAt ?? null;
  const source = response?.meta.source ?? null;

  // 분봉 전환 가능 여부: 일봉/주봉/월봉에서 데이터가 있을 때
  const canSwitchToMinute = timeframe !== "MINUTE" && data.length > 0;

  return {
    data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError || (!!error && !data.length),
    isStale,
    error,
    cachedAt,
    source,
    retryAfterMs,
    cooldownUntil,
    refetch,
    canSwitchToMinute,
  };
}

// ─────────────────────────────────────────────────────────────
// Lazy 분봉 훅 (명시적 요청 시에만 로딩)
// ─────────────────────────────────────────────────────────────

export interface UseLazyMinuteChartResult extends UseChartDataResult {
  /** 분봉 데이터 로딩 시작 */
  loadMinuteData: () => void;
  /** 로딩 요청 여부 */
  isRequested: boolean;
}

/**
 * Lazy 분봉 데이터 훅
 *
 * 분봉 데이터는 기본적으로 로딩하지 않고,
 * 사용자가 명시적으로 요청할 때만 로딩한다.
 * (요청량 감소 목적)
 */
export function useLazyMinuteChart(
  stockCode: string | null,
  minuteScope: MinuteScope = "1"
): UseLazyMinuteChartResult {
  const [isRequested, setIsRequested] = useState(false);

  const result = useChartData({
    stockCode,
    timeframe: "MINUTE",
    minuteScope,
    enabled: isRequested,
    limit: 200,
  });

  const loadMinuteData = useCallback(() => {
    setIsRequested(true);
  }, []);

  // stockCode 변경 시 리셋
  useEffect(() => {
    setIsRequested(false);
  }, [stockCode]);

  return {
    ...result,
    loadMinuteData,
    isRequested,
  };
}

// ─────────────────────────────────────────────────────────────
// 분봉 실패 시 일봉 폴백 훅
// ─────────────────────────────────────────────────────────────

export interface UseChartWithFallbackResult extends UseChartDataResult {
  /** 현재 표시 중인 타임프레임 */
  activeTimeframe: ChartTimeframe;
  /** 원래 요청한 타임프레임 */
  requestedTimeframe: ChartTimeframe;
  /** 폴백이 발생했는지 여부 */
  isFallback: boolean;
  /** 폴백 비활성화 (사용자 옵션) */
  disableFallback: boolean;
  /** 폴백 활성화/비활성화 토글 */
  setDisableFallback: (value: boolean) => void;
}

/**
 * 분봉 실패 시 일봉으로 자동 폴백하는 훅
 */
export function useChartWithFallback({
  stockCode,
  timeframe = "DAY",
  minuteScope = "1",
  enabled = true,
  limit = 200,
}: Omit<UseChartDataProps, "pollingInterval">): UseChartWithFallbackResult {
  const [disableFallback, setDisableFallback] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  // 원래 타임프레임 데이터 요청
  const primaryResult = useChartData({
    stockCode,
    timeframe,
    minuteScope,
    enabled,
    limit,
  });

  // 폴백용 일봉 데이터 요청 (분봉 실패 시에만)
  const shouldFallback =
    timeframe === "MINUTE" &&
    !disableFallback &&
    primaryResult.isError &&
    !primaryResult.data.length;

  const fallbackResult = useChartData({
    stockCode,
    timeframe: "DAY",
    enabled: shouldFallback,
    limit,
  });

  // 폴백 상태 업데이트
  useEffect(() => {
    if (shouldFallback && fallbackResult.data.length > 0) {
      setFallbackActive(true);
    } else if (!primaryResult.isError || primaryResult.data.length > 0) {
      setFallbackActive(false);
    }
  }, [shouldFallback, fallbackResult.data.length, primaryResult.isError, primaryResult.data.length]);

  // 폴백 활성 시 일봉 데이터 반환
  if (fallbackActive && fallbackResult.data.length > 0) {
    return {
      ...fallbackResult,
      activeTimeframe: "DAY",
      requestedTimeframe: timeframe,
      isFallback: true,
      disableFallback,
      setDisableFallback,
    };
  }

  // 기본: 원래 타임프레임 데이터 반환
  return {
    ...primaryResult,
    activeTimeframe: timeframe,
    requestedTimeframe: timeframe,
    isFallback: false,
    disableFallback,
    setDisableFallback,
  };
}
