"use client";

/**
 * 차트 데이터 훅 (리스크 최소화 버전)
 *
 * 전략:
 * 1. 종목 선택 시 1회만 로드 (자동 폴링 없음)
 * 2. 10분 간격 백그라운드 갱신 (탭이 visible일 때만)
 * 3. 8050 발생 시 30~60분 쿨다운 (자동 갱신 중단)
 * 4. stale/cached 데이터 항상 표시 (빈 화면 금지)
 * 5. 재시도는 사용자 버튼으로만
 */

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChartApiResponse, ChartError } from "@/lib/chart/chart-types";
import type { Candle, ChartTimeframe, MinuteScope } from "@/types";
// 클라이언트 안전한 쿨다운 상태 관리 (server-only 모듈 아님)
import {
  is8050CooldownActive,
  get8050CooldownRemainingMs,
  get8050CooldownUntil,
  activate8050Cooldown,
} from "@/lib/chart/cooldown-state";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

const BACKGROUND_REFRESH_INTERVAL_MS = 10 * 60_000; // 10분
const STALE_TIME_MS = 5 * 60_000; // 5분 (캐시 유효 시간)
const GC_TIME_MS = 30 * 60_000; // 30분 (GC 시간)

// ─────────────────────────────────────────────────────────────
// 로깅 헬퍼 (DEBUG_CHART_CALLS=1 또는 개발 환경에서 활성화)
// ─────────────────────────────────────────────────────────────
const DEBUG_ENABLED =
  typeof window !== "undefined" &&
  (process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_DEBUG_CHART === "1");

function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface LogContext {
  id: string;
  symbol: string;
  timeframe: string;
  minuteScope?: string;
  reason?: string;
  [key: string]: unknown;
}

function logChartRequest(phase: "REQ" | "RES" | "ERR", ctx: LogContext): void {
  if (!DEBUG_ENABLED) return;

  const { id, symbol, timeframe, minuteScope, reason, ...rest } = ctx;
  const details = Object.entries(rest)
    .map(([k, v]) => `${k}=${v}`)
    .join(" ");

  console.log(
    `[Chart][${phase}] id=${id} symbol=${symbol} timeframe=${timeframe}${
      minuteScope ? `-${minuteScope}` : ""
    }${reason ? ` reason=${reason}` : ""} ${details}`
  );
}

// ─────────────────────────────────────────────────────────────
// API Route를 통한 차트 데이터 조회
// ─────────────────────────────────────────────────────────────

async function fetchChartFromAPI(
  stockCode: string,
  timeframe: ChartTimeframe,
  minuteScope?: MinuteScope,
  limit = 200,
  signal?: AbortSignal,
  requestId?: string
): Promise<ChartApiResponse> {
  const params = new URLSearchParams({
    timeframe,
    limit: String(limit),
  });

  if (timeframe === "MINUTE" && minuteScope) {
    params.set("minuteScope", minuteScope);
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  // 요청 추적용 ID (서버 로그와 연동)
  if (requestId) {
    headers["X-Request-Id"] = requestId;
  }

  const response = await fetch(`/api/chart/${stockCode}?${params}`, {
    signal,
    headers,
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
  /** 백그라운드 자동 갱신 활성화 (기본: false) */
  enableBackgroundRefresh?: boolean;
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
  /** 8050 쿨다운 활성 여부 */
  is8050Cooldown: boolean;
  /** 8050 쿨다운 남은 시간 (ms) */
  cooldownRemainingMs: number;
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
  timeframe = "DAY",
  minuteScope = "1",
  enabled = true,
  limit = 200,
  enableBackgroundRefresh = false, // 기본 OFF (리스크 최소화)
}: UseChartDataProps): UseChartDataResult {
  const queryClient = useQueryClient();

  // 8050 쿨다운 상태
  const [cooldownRemainingMs, setCooldownRemainingMs] = useState(0);
  const [is8050Cooldown, setIs8050Cooldown] = useState(false);

  // 백그라운드 갱신 타이머
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const cooldownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 쿼리 활성화 조건: stockCode 있고 enabled이고 쿨다운 아닐 때
  const canFetch = Boolean(stockCode) && enabled && !is8050Cooldown;

  // React Query (폴링 없음)
  const query = useQuery<ChartApiResponse>({
    queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
    enabled: canFetch,
    queryFn: async ({ signal }) => {
      if (!stockCode) {
        throw new Error("stockCode is required");
      }

      const requestId = generateRequestId();
      const startTime = Date.now();
      const scope = timeframe === "MINUTE" ? minuteScope : undefined;

      // 요청 로그
      logChartRequest("REQ", {
        id: requestId,
        symbol: stockCode,
        timeframe,
        minuteScope: scope,
        reason: "query",
        enabled: canFetch,
        is8050Cooldown,
        visibilityState: typeof document !== "undefined" ? document.visibilityState : "unknown",
        refetchInterval: "false",
        retryCount: 0,
      });

      const response = await fetchChartFromAPI(
        stockCode,
        timeframe,
        scope,
        limit,
        signal,
        requestId
      );

      const durationMs = Date.now() - startTime;

      if (response.error) {
        // 에러 로그
        logChartRequest("ERR", {
          id: requestId,
          symbol: stockCode,
          timeframe,
          minuteScope: scope,
          errorCode: response.error.code,
          message: response.error.message,
          durationMs,
          nextRetryMs: "none",
          nextRefetchMs: "none",
          source: response.meta.source,
        });

        // 8050 에러 처리
        if (response.error.code === "8050") {
          // 쿨다운 활성화 (기본 30분)
          const cooldownMs = response.error.retryAfterMs ?? 30 * 60_000;
          activate8050Cooldown(cooldownMs);
          // 쿨다운 상태 업데이트 (다음 tick에서)
          setTimeout(() => {
            setIs8050Cooldown(true);
            setCooldownRemainingMs(get8050CooldownRemainingMs());
          }, 0);
        }
      } else {
        // 성공 로그
        logChartRequest("RES", {
          id: requestId,
          symbol: stockCode,
          timeframe,
          minuteScope: scope,
          status: "success",
          source: response.meta.source,
          durationMs,
          dataCount: response.data?.length ?? 0,
        });
      }

      return response;
    },
    staleTime: STALE_TIME_MS,
    gcTime: GC_TIME_MS,
    refetchInterval: false, // 자동 폴링 비활성화
    refetchOnWindowFocus: false,
    retry: false, // 프론트 재시도 비활성화 (사용자 버튼으로만)
  });

  // ─────────────────────────────────────────────────────────
  // 8050 쿨다운 상태 동기화
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    // 초기 상태 설정
    if (is8050CooldownActive()) {
      setIs8050Cooldown(true);
      setCooldownRemainingMs(get8050CooldownRemainingMs());
    }

    // 1초마다 쿨다운 상태 체크
    cooldownTimerRef.current = setInterval(() => {
      const active = is8050CooldownActive();
      const remaining = get8050CooldownRemainingMs();

      setIs8050Cooldown(active);
      setCooldownRemainingMs(remaining);

      // 쿨다운 종료 시 로그
      if (!active && remaining === 0) {
        console.log("[useChartData] 8050 cooldown ended");
      }
    }, 1000);

    return () => {
      if (cooldownTimerRef.current) {
        clearInterval(cooldownTimerRef.current);
      }
    };
  }, []);

  // ─────────────────────────────────────────────────────────
  // 10분 백그라운드 갱신 (옵션, 기본 OFF)
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    // 백그라운드 갱신이 비활성화되어 있으면 타이머 설정 안 함
    if (!enableBackgroundRefresh || !stockCode || !enabled) {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      return;
    }

    const performBackgroundRefresh = () => {
      // 쿨다운 중이면 갱신하지 않음
      if (is8050CooldownActive()) {
        if (process.env.NODE_ENV === "development" || process.env.DEBUG_CHART_CALLS === "1") {
          console.log("[useChartData] Skipping refresh: 8050 cooldown active");
        }
        return;
      }

      // 탭이 보이지 않으면 갱신하지 않음
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        if (process.env.NODE_ENV === "development" || process.env.DEBUG_CHART_CALLS === "1") {
          console.log("[useChartData] Skipping refresh: tab not visible");
        }
        return;
      }

      if (process.env.NODE_ENV === "development" || process.env.DEBUG_CHART_CALLS === "1") {
        console.log(`[useChartData] Background refresh: ${stockCode}/${timeframe}`);
      }
      queryClient.invalidateQueries({
        queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
      });
    };

    // 10분 간격 타이머 설정
    refreshTimerRef.current = setInterval(
      performBackgroundRefresh,
      BACKGROUND_REFRESH_INTERVAL_MS
    );

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [stockCode, timeframe, minuteScope, enabled, enableBackgroundRefresh, queryClient]);

  // ─────────────────────────────────────────────────────────
  // 수동 재시도 (사용자 버튼)
  // ─────────────────────────────────────────────────────────
  const refetch = useCallback(() => {
    // 쿨다운 중이라도 수동 재시도는 허용 (한 번만)
    const requestId = generateRequestId();
    logChartRequest("REQ", {
      id: requestId,
      symbol: stockCode ?? "unknown",
      timeframe,
      minuteScope: timeframe === "MINUTE" ? minuteScope : undefined,
      reason: "manual-retry",
      is8050Cooldown,
      visibilityState: typeof document !== "undefined" ? document.visibilityState : "unknown",
    });

    queryClient.invalidateQueries({
      queryKey: getChartQueryKey(stockCode, timeframe, minuteScope),
    });
  }, [stockCode, timeframe, minuteScope, queryClient, is8050Cooldown]);

  // ─────────────────────────────────────────────────────────
  // 결과 추출
  // ─────────────────────────────────────────────────────────
  const response = query.data;
  const data = response?.data ?? [];
  const isStale = response?.meta.isStale ?? false;
  const error = response?.error ?? null;
  const cachedAt = response?.meta.cachedAt ?? null;
  const source = response?.meta.source ?? null;

  // 쿨다운 종료 시점 계산
  const cooldownUntil =
    is8050Cooldown && get8050CooldownUntil() > 0
      ? new Date(get8050CooldownUntil()).toISOString()
      : null;

  // 분봉 전환 가능 여부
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
    is8050Cooldown,
    cooldownRemainingMs,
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
}: UseChartDataProps): UseChartWithFallbackResult {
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
