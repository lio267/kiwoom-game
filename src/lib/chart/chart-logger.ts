/**
 * 차트 API 구조화 로거
 *
 * 목적: 8050 등 에러 원인을 확정할 수 있는 관측(observability) 제공
 *
 * 로그 형식:
 * - 서버: JSON 구조화 로그 (분석 도구 연동 용이)
 * - 클라이언트: 콘솔 그룹 로그 (디버깅 용이)
 */

import type { ChartTimeframe, MinuteScope } from "@/types";
import type { ChartLogEvent, ChartErrorCode, CircuitState } from "./chart-types";
import { generateRequestId } from "./chart-types";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface LoggerConfig {
  /** 로그 레벨 */
  level: "debug" | "info" | "warn" | "error";
  /** 샘플링 비율 (0-1, 1=모든 로그 출력) */
  sampleRate: number;
  /** 커스텀 로그 핸들러 (예: Sentry, DataDog 등) */
  customHandler?: (event: ChartLogEvent) => void;
}

const DEFAULT_CONFIG: LoggerConfig = {
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  sampleRate: 1,
};

let config: LoggerConfig = { ...DEFAULT_CONFIG };

/**
 * 로거 설정 변경
 */
export function configureChartLogger(newConfig: Partial<LoggerConfig>): void {
  config = { ...config, ...newConfig };
}

// ─────────────────────────────────────────────────────────────
// 로그 레벨 우선순위
// ─────────────────────────────────────────────────────────────

const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function shouldLog(level: keyof typeof LOG_LEVELS): boolean {
  if (Math.random() > config.sampleRate) {
    return false;
  }
  return LOG_LEVELS[level] >= LOG_LEVELS[config.level];
}

// ─────────────────────────────────────────────────────────────
// 서버/클라이언트 구분
// ─────────────────────────────────────────────────────────────

const isServer = typeof window === "undefined";

// ─────────────────────────────────────────────────────────────
// 로그 함수
// ─────────────────────────────────────────────────────────────

function emitLog(event: ChartLogEvent, level: keyof typeof LOG_LEVELS): void {
  if (!shouldLog(level)) {
    return;
  }

  // 커스텀 핸들러 호출 (Sentry, DataDog 등)
  if (config.customHandler) {
    try {
      config.customHandler(event);
    } catch (e) {
      console.error("[ChartLogger] Custom handler error:", e);
    }
  }

  // 서버 로그 (JSON 구조화)
  if (isServer) {
    const logFn = level === "error" ? console.error
      : level === "warn" ? console.warn
      : level === "debug" ? console.debug
      : console.info;

    logFn(JSON.stringify({
      _type: "chart_api_log",
      ...event,
      env: process.env.NODE_ENV,
    }));
    return;
  }

  // 클라이언트 로그 (그룹 형태)
  const prefix = `[Chart/${event.type}]`;
  const logFn = level === "error" ? console.error
    : level === "warn" ? console.warn
    : level === "debug" ? console.debug
    : console.info;

  if (level === "debug") {
    console.groupCollapsed(prefix, event.symbol, event.timeframe);
    console.table(event);
    console.groupEnd();
  } else {
    logFn(prefix, {
      symbol: event.symbol,
      timeframe: event.timeframe,
      ...(event.errorCode && { errorCode: event.errorCode }),
      ...(event.durationMs && { durationMs: event.durationMs }),
      ...(event.source && { source: event.source }),
    });
  }
}

// ─────────────────────────────────────────────────────────────
// 공개 로그 함수
// ─────────────────────────────────────────────────────────────

/**
 * 요청 시작 로그
 */
export function logChartRequest(
  symbol: string,
  timeframe: ChartTimeframe,
  minuteScope?: MinuteScope,
  requestId?: string
): string {
  const rid = requestId ?? generateRequestId();

  emitLog({
    type: "request",
    requestId: rid,
    symbol,
    timeframe,
    minuteScope,
    timestamp: new Date().toISOString(),
  }, "debug");

  return rid;
}

/**
 * 요청 성공 로그
 */
export function logChartSuccess(
  requestId: string,
  symbol: string,
  timeframe: ChartTimeframe,
  options: {
    minuteScope?: MinuteScope;
    durationMs: number;
    source: "fresh" | "cache" | "stale_fallback";
    cacheAge?: number;
    candleCount?: number;
  }
): void {
  emitLog({
    type: "success",
    requestId,
    symbol,
    timeframe,
    minuteScope: options.minuteScope,
    timestamp: new Date().toISOString(),
    durationMs: options.durationMs,
    source: options.source,
    cacheAge: options.cacheAge,
  }, "info");
}

/**
 * 요청 에러 로그
 */
export function logChartError(
  requestId: string,
  symbol: string,
  timeframe: ChartTimeframe,
  options: {
    minuteScope?: MinuteScope;
    durationMs?: number;
    errorCode: ChartErrorCode;
    errorMessage: string;
    upstreamStatus?: number;
    retryCount?: number;
    circuitState?: CircuitState;
  }
): void {
  emitLog({
    type: "error",
    requestId,
    symbol,
    timeframe,
    minuteScope: options.minuteScope,
    timestamp: new Date().toISOString(),
    durationMs: options.durationMs,
    errorCode: options.errorCode,
    errorMessage: options.errorMessage,
    upstreamStatus: options.upstreamStatus,
    retryCount: options.retryCount,
    circuitState: options.circuitState,
  }, "error");
}

/**
 * 캐시 히트 로그
 */
export function logChartCacheHit(
  requestId: string,
  symbol: string,
  timeframe: ChartTimeframe,
  options: {
    minuteScope?: MinuteScope;
    cacheAge: number;
    isStale: boolean;
  }
): void {
  emitLog({
    type: "cache_hit",
    requestId,
    symbol,
    timeframe,
    minuteScope: options.minuteScope,
    timestamp: new Date().toISOString(),
    source: options.isStale ? "stale_fallback" : "cache",
    cacheAge: options.cacheAge,
  }, "debug");
}

/**
 * 서킷 오픈 로그
 */
export function logCircuitOpen(
  requestId: string,
  symbol: string,
  timeframe: ChartTimeframe,
  options: {
    minuteScope?: MinuteScope;
    retryAfterMs: number;
  }
): void {
  emitLog({
    type: "circuit_open",
    requestId,
    symbol,
    timeframe,
    minuteScope: options.minuteScope,
    timestamp: new Date().toISOString(),
    circuitState: "open",
  }, "warn");
}

/**
 * Stale fallback 사용 로그
 */
export function logStaleFallback(
  requestId: string,
  symbol: string,
  timeframe: ChartTimeframe,
  options: {
    minuteScope?: MinuteScope;
    cacheAge: number;
    originalError: string;
  }
): void {
  emitLog({
    type: "fallback",
    requestId,
    symbol,
    timeframe,
    minuteScope: options.minuteScope,
    timestamp: new Date().toISOString(),
    source: "stale_fallback",
    cacheAge: options.cacheAge,
    errorMessage: options.originalError,
  }, "warn");
}

// ─────────────────────────────────────────────────────────────
// 클라이언트 Analytics 훅
// ─────────────────────────────────────────────────────────────

export interface ChartAnalyticsEvent {
  event: "chart_load_start" | "chart_load_success" | "chart_load_error" | "chart_fallback";
  symbol: string;
  timeframe: ChartTimeframe;
  minuteScope?: MinuteScope;
  durationMs?: number;
  source?: "fresh" | "cache" | "stale_fallback";
  errorCode?: ChartErrorCode;
  errorMessage?: string;
}

type AnalyticsHandler = (event: ChartAnalyticsEvent) => void;

let analyticsHandler: AnalyticsHandler | null = null;

/**
 * 클라이언트 Analytics 핸들러 등록
 * (예: Google Analytics, Mixpanel 등)
 */
export function setChartAnalyticsHandler(handler: AnalyticsHandler): void {
  analyticsHandler = handler;
}

/**
 * Analytics 이벤트 전송
 */
export function trackChartEvent(event: ChartAnalyticsEvent): void {
  if (analyticsHandler) {
    try {
      analyticsHandler(event);
    } catch (e) {
      console.error("[ChartAnalytics] Handler error:", e);
    }
  }

  // 개발 환경에서는 콘솔에도 출력
  if (process.env.NODE_ENV !== "production") {
    console.debug("[ChartAnalytics]", event);
  }
}
