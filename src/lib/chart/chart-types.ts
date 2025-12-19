/**
 * 차트 API 표준 응답 스펙
 * 서버/프론트 모두 이 타입을 기준으로 동작
 */

import type { Candle, ChartTimeframe, MinuteScope } from "@/types";

// ─────────────────────────────────────────────────────────────
// 에러 코드 정의
// ─────────────────────────────────────────────────────────────

export type ChartErrorCode =
  | "8050"                    // IP 제한 (키움)
  | "UPSTREAM_TIMEOUT"        // 업스트림 타임아웃
  | "RATE_LIMIT"              // 429
  | "CIRCUIT_OPEN"            // 서킷브레이커 열림
  | "TOKEN_ERROR"             // 토큰 에러
  | "NO_DATA"                 // 데이터 없음
  | "QUEUE_TIMEOUT"           // 요청 큐 타임아웃
  | "ABORTED"                 // 요청 취소 (사용자/타임아웃)
  | "UNKNOWN";                // 알 수 없는 에러

// ─────────────────────────────────────────────────────────────
// 에러코드별 정책
// ─────────────────────────────────────────────────────────────

export interface ErrorPolicy {
  /** 재시도 가능 여부 */
  isRetryable: boolean;
  /** 기본 재시도 대기 시간 (ms) */
  retryAfterMs: number;
  /** 쿨다운 시간 (ms) - 8050 등 심각한 에러용 */
  cooldownMs: number;
  /** 최대 재시도 횟수 */
  maxRetries: number;
  /** 백오프 배수 */
  backoffMultiplier: number;
}

export const ERROR_POLICIES: Record<ChartErrorCode, ErrorPolicy> = {
  "8050": {
    isRetryable: false,
    retryAfterMs: 30_000,
    cooldownMs: 60_000,       // 1분 쿨다운
    maxRetries: 0,            // 재시도 안 함
    backoffMultiplier: 1,
  },
  UPSTREAM_TIMEOUT: {
    isRetryable: true,
    retryAfterMs: 5_000,
    cooldownMs: 0,
    maxRetries: 3,
    backoffMultiplier: 2,
  },
  RATE_LIMIT: {
    isRetryable: true,
    retryAfterMs: 2_000,
    cooldownMs: 0,
    maxRetries: 5,
    backoffMultiplier: 2,
  },
  CIRCUIT_OPEN: {
    isRetryable: true,
    retryAfterMs: 30_000,
    cooldownMs: 30_000,
    maxRetries: 1,
    backoffMultiplier: 1,
  },
  TOKEN_ERROR: {
    isRetryable: false,
    retryAfterMs: 0,
    cooldownMs: 0,
    maxRetries: 0,
    backoffMultiplier: 1,
  },
  NO_DATA: {
    isRetryable: false,
    retryAfterMs: 60_000,     // 1분 후 재시도 권장
    cooldownMs: 0,
    maxRetries: 0,
    backoffMultiplier: 1,
  },
  QUEUE_TIMEOUT: {
    isRetryable: true,
    retryAfterMs: 5_000,
    cooldownMs: 0,
    maxRetries: 2,
    backoffMultiplier: 1.5,
  },
  ABORTED: {
    isRetryable: false,      // 취소된 요청은 재시도 안 함
    retryAfterMs: 0,
    cooldownMs: 0,
    maxRetries: 0,
    backoffMultiplier: 1,
  },
  UNKNOWN: {
    isRetryable: true,
    retryAfterMs: 10_000,
    cooldownMs: 0,
    maxRetries: 2,
    backoffMultiplier: 2,
  },
};

// ─────────────────────────────────────────────────────────────
// 메타 정보
// ─────────────────────────────────────────────────────────────

export interface ChartMeta {
  /** 종목 코드 */
  symbol: string;
  /** 타임프레임 */
  timeframe: ChartTimeframe;
  /** 분봉 스코프 (분봉인 경우) */
  minuteScope?: MinuteScope;
  /** stale 데이터 여부 (캐시에서 반환된 경우) */
  isStale: boolean;
  /** 캐시된 시점 (ISO string) */
  cachedAt: string | null;
  /** 데이터 소스 */
  source: "fresh" | "cache" | "stale_fallback";
  /** 요청 ID (로그 추적용) */
  requestId: string;
  /** 서버 처리 시간 (ms) */
  durationMs?: number;
  /** 캐시 키 (디버깅용) */
  cacheKey?: string;
}

// ─────────────────────────────────────────────────────────────
// 에러 정보
// ─────────────────────────────────────────────────────────────

export interface ChartError {
  /** 에러 코드 */
  code: ChartErrorCode;
  /** 에러 메시지 */
  message: string;
  /** 재시도 대기 시간 (ms) - 프론트에서 이 시간 후 재시도 */
  retryAfterMs?: number;
  /** 쿨다운 종료 시점 (ISO string) */
  cooldownUntil?: string;
  /** 재시도 가능 여부 */
  isRetryable: boolean;
  /** 남은 재시도 횟수 */
  remainingRetries?: number;
}

// ─────────────────────────────────────────────────────────────
// API 응답 타입
// ─────────────────────────────────────────────────────────────

export interface ChartApiResponse {
  /** 캔들 데이터 (없으면 null) */
  data: Candle[] | null;
  /** 메타 정보 */
  meta: ChartMeta;
  /** 에러 정보 (성공 시 null) */
  error: ChartError | null;
}

// ─────────────────────────────────────────────────────────────
// 요청 파라미터 (완전화)
// ─────────────────────────────────────────────────────────────

export interface ChartRequestParams {
  /** 종목 코드 */
  symbol: string;
  /** 타임프레임 */
  timeframe: ChartTimeframe;
  /** 분봉 스코프 (분봉인 경우) */
  minuteScope?: MinuteScope;
  /** 기준일 (YYYYMMDD) */
  baseDate?: string;
  /** 최대 캔들 수 (기본 200) */
  limit?: number;
  /** 수정주가 타입 (0: 무수정, 1: 수정주가) */
  adjustType?: "0" | "1";
  /** 시작일 (범위 조회 시) */
  fromDate?: string;
  /** 종료일 (범위 조회 시) */
  toDate?: string;
  /** 취소 시그널 (AbortController.signal) */
  signal?: AbortSignal;
}

// ─────────────────────────────────────────────────────────────
// 캐시 엔트리
// ─────────────────────────────────────────────────────────────

export interface ChartCacheEntry {
  data: Candle[];
  cachedAt: number;
  expiresAt: number;
  /** 마지막 성공 데이터 (stale fallback용) */
  isLastSuccess: boolean;
  /** 원본 요청 파라미터 (검증용) */
  params?: ChartRequestParams;
}

// ─────────────────────────────────────────────────────────────
// 서킷브레이커 상태
// ─────────────────────────────────────────────────────────────

export type CircuitState = "closed" | "open" | "half_open";

export interface CircuitBreakerStatus {
  state: CircuitState;
  failureCount: number;
  lastFailureAt: number | null;
  openUntil: number | null;
}

// ─────────────────────────────────────────────────────────────
// 로그 이벤트
// ─────────────────────────────────────────────────────────────

export interface ChartLogEvent {
  type: "request" | "success" | "error" | "cache_hit" | "circuit_open" | "fallback" | "queue";
  requestId: string;
  symbol: string;
  timeframe: ChartTimeframe;
  minuteScope?: MinuteScope;
  timestamp: string;
  durationMs?: number;
  upstreamStatus?: number;
  errorCode?: ChartErrorCode;
  errorMessage?: string;
  retryCount?: number;
  source?: "fresh" | "cache" | "stale_fallback";
  cacheAge?: number;
  circuitState?: CircuitState;
  cacheKey?: string;
  queuePosition?: number;
  queueSize?: number;
}

// ─────────────────────────────────────────────────────────────
// 캐시 키 생성 (완전화 - 모든 파라미터 포함)
// ─────────────────────────────────────────────────────────────

/**
 * 모든 요청 파라미터를 포함한 정규화된 캐시 키 생성
 *
 * 포함 항목:
 * - symbol
 * - timeframe
 * - minuteScope (분봉인 경우)
 * - baseDate
 * - limit
 * - adjustType
 * - fromDate/toDate (범위 조회 시)
 */
export function buildChartCacheKey(params: ChartRequestParams): string {
  const {
    symbol,
    timeframe,
    minuteScope,
    baseDate,
    limit,
    adjustType,
    fromDate,
    toDate,
  } = params;

  // 정규화된 파라미터 객체 생성 (undefined 제거, 정렬)
  const normalized: Record<string, string | number> = {
    s: symbol,
    tf: timeframe,
  };

  if (timeframe === "MINUTE" && minuteScope) {
    normalized.ms = minuteScope;
  }

  if (baseDate) {
    normalized.bd = baseDate;
  }

  if (limit !== undefined && limit !== 200) {
    // 기본값이 아닌 경우만 포함
    normalized.l = limit;
  }

  if (adjustType !== undefined && adjustType !== "1") {
    // 기본값이 아닌 경우만 포함
    normalized.at = adjustType;
  }

  if (fromDate) {
    normalized.fd = fromDate;
  }

  if (toDate) {
    normalized.td = toDate;
  }

  // 키 문자열 생성
  const keyParts = Object.entries(normalized)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");

  const rawKey = `chart|${keyParts}`;

  // 키가 100자 이상이면 해시 사용
  if (rawKey.length > 100) {
    return `chart:${stableHash(rawKey)}`;
  }

  return rawKey;
}

/**
 * 간단한 legacy 키 생성 (하위 호환성)
 * @deprecated buildChartCacheKey 사용 권장
 */
export function buildSimpleCacheKey(
  symbol: string,
  timeframe: ChartTimeframe,
  minuteScope?: MinuteScope
): string {
  return buildChartCacheKey({ symbol, timeframe, minuteScope });
}

/**
 * 안정적인 해시 함수 (djb2 알고리즘)
 * SHA-1보다 빠르고, 캐시 키 용도로 충분한 분포
 */
function stableHash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  // 양수로 변환하고 16진수 문자열로
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * 요청 ID 생성
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Abort 에러 클래스
 */
export class ChartAbortError extends Error {
  readonly isAbort = true;
  readonly reason: "user" | "timeout" | "unmount";

  constructor(reason: "user" | "timeout" | "unmount" = "user") {
    super(reason === "timeout" ? "Request timed out" : "Request aborted");
    this.name = "ChartAbortError";
    this.reason = reason;
  }
}

/**
 * Abort 에러 여부 확인
 */
export function isAbortError(error: unknown): boolean {
  if (error instanceof ChartAbortError) return true;
  if (error instanceof DOMException && error.name === "AbortError") return true;
  if (error instanceof Error && error.name === "AbortError") return true;
  return false;
}

/**
 * 에러 정책 조회
 */
export function getErrorPolicy(code: ChartErrorCode): ErrorPolicy {
  return ERROR_POLICIES[code] ?? ERROR_POLICIES.UNKNOWN;
}

/**
 * 백오프 시간 계산
 */
export function calculateBackoff(
  code: ChartErrorCode,
  attemptNumber: number
): number {
  const policy = getErrorPolicy(code);
  const base = policy.retryAfterMs;
  const multiplier = Math.pow(policy.backoffMultiplier, attemptNumber);
  const jitter = Math.random() * 1000; // 0-1초 지터
  return Math.min(base * multiplier + jitter, 60_000); // 최대 60초
}
