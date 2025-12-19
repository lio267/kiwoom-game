/**
 * 차트 데이터 서비스 (통합 진입점)
 *
 * 모든 차트 요청은 이 서비스를 통해 처리:
 * 1. 글로벌 Rate Limiter (토큰버킷 + 큐)
 * 2. 공유/로컬 캐시 + Request Coalescing
 * 3. 서킷브레이커 (로컬 + 공유)
 * 4. 에러코드별 차등 정책
 * 5. Stale Fallback
 * 6. 구조화 로깅
 */

import type { Candle, ChartTimeframe, MinuteScope } from "@/types";
import type {
  ChartApiResponse,
  ChartError,
  ChartErrorCode,
  ChartMeta,
  ChartRequestParams,
} from "./chart-types";
import {
  generateRequestId,
  buildChartCacheKey,
  getErrorPolicy,
  calculateBackoff,
  isAbortError,
  ChartAbortError,
} from "./chart-types";

import {
  canMakeRequest as canMakeLocalRequest,
  recordSuccess as recordLocalSuccess,
  recordFailure as recordLocalFailure,
  getCircuitStatus as getLocalCircuitStatus,
} from "./circuit-breaker";

import {
  canMakeSharedRequest,
  recordSharedSuccess,
  recordSharedFailure,
  isRedisConnected,
} from "./shared-cache";

import {
  getFromCache,
  setToCache,
  getLastSuccess,
  dedupeChartRequest,
  getTtl,
  isMarketOpen,
} from "./chart-cache";

import {
  executeWithRateLimit,
  QueueTimeoutError,
  getQueueStatus,
} from "./rate-limiter";

import {
  logChartRequest,
  logChartSuccess,
  logChartError,
  logChartCacheHit,
  logCircuitOpen,
  logStaleFallback,
} from "./chart-logger";

import {
  recordErrorAndAlert,
  alertCircuitOpen,
} from "./ops-alert";

import {
  fetchMinuteCandles,
  fetchDailyCandles,
  fetchWeeklyCandles,
  fetchMonthlyCandles,
  fetchYearlyCandles,
} from "@/lib/kiwoom/chart";

import { isIpRestrictionError, KiwoomApiError } from "@/lib/kiwoom/fetch/kiwoom-error";
import { is8050CooldownActive } from "@/lib/kiwoom/fetch/kiwoom-fetch";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface ServiceConfig {
  /** 기본 캔들 제한 */
  defaultLimit: number;
  /** 분봉 캔들 제한 */
  minuteLimit: number;
  /** Rate Limiter 사용 여부 */
  useRateLimiter: boolean;
  /** 공유 서킷브레이커 사용 여부 */
  useSharedCircuit: boolean;
}

const DEFAULT_CONFIG: ServiceConfig = {
  defaultLimit: 200,
  minuteLimit: 200,
  useRateLimiter: true,
  useSharedCircuit: true,
};

// ─────────────────────────────────────────────────────────────
// 에러 코드 변환
// ─────────────────────────────────────────────────────────────

function toChartErrorCode(error: unknown): ChartErrorCode {
  // Abort 에러 체크 (가장 먼저)
  if (isAbortError(error)) {
    return "ABORTED";
  }

  if (error instanceof QueueTimeoutError) {
    return "QUEUE_TIMEOUT";
  }

  if (isIpRestrictionError(error)) {
    return "8050";
  }

  if (error instanceof KiwoomApiError) {
    if (error.errorType === "token") return "TOKEN_ERROR";
    if (error.errorType === "rate_limit") return "RATE_LIMIT";
  }

  const status = (error as { response?: { status?: number } })?.response?.status;
  if (status === 429) return "RATE_LIMIT";
  if (status === 408 || (error as { code?: string })?.code === "ECONNABORTED") {
    return "UPSTREAM_TIMEOUT";
  }

  return "UNKNOWN";
}

// ─────────────────────────────────────────────────────────────
// 업스트림 호출 함수
// ─────────────────────────────────────────────────────────────

async function fetchUpstream(params: ChartRequestParams): Promise<Candle[]> {
  const { symbol, timeframe, minuteScope = "1", baseDate, adjustType = "1" } = params;

  switch (timeframe) {
    case "MINUTE":
      return fetchMinuteCandles(symbol, minuteScope, adjustType);
    case "DAY":
      return fetchDailyCandles(symbol, baseDate, adjustType);
    case "WEEK":
      return fetchWeeklyCandles(symbol, baseDate, adjustType);
    case "MONTH":
      return fetchMonthlyCandles(symbol, baseDate, adjustType);
    case "YEAR":
      return fetchYearlyCandles(symbol, baseDate, adjustType);
    default:
      return [];
  }
}

// ─────────────────────────────────────────────────────────────
// 재시도 + 백오프
// ─────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  params: ChartRequestParams,
  requestId: string
): Promise<{ data: Candle[]; retryCount: number }> {
  let lastError: unknown;
  let retryCount = 0;
  const maxRetries = 5;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const data = await fetchUpstream(params);
      return { data, retryCount };
    } catch (error) {
      lastError = error;
      retryCount = attempt;

      const errorCode = toChartErrorCode(error);
      const policy = getErrorPolicy(errorCode);

      // 재시도 불가 에러
      if (!policy.isRetryable || attempt >= policy.maxRetries) {
        throw error;
      }

      // 마지막 시도
      if (attempt >= maxRetries) {
        throw error;
      }

      // 백오프 후 재시도
      const backoffMs = calculateBackoff(errorCode, attempt);
      console.warn(
        `[ChartService] Retry ${attempt + 1}/${policy.maxRetries} for ${params.symbol}/${params.timeframe} in ${backoffMs}ms`
      );
      await sleep(backoffMs);
    }
  }

  throw lastError;
}

// ─────────────────────────────────────────────────────────────
// 서킷브레이커 통합 (로컬 + 공유)
// ─────────────────────────────────────────────────────────────

async function canMakeRequest(
  config: ServiceConfig
): Promise<{ allowed: boolean; state: string; retryAfterMs?: number }> {
  // 1. 공유 서킷 확인
  if (config.useSharedCircuit && await isRedisConnected()) {
    const shared = await canMakeSharedRequest();
    if (!shared.allowed) {
      return shared;
    }
  }

  // 2. 로컬 서킷 확인
  return canMakeLocalRequest();
}

async function recordSuccess(config: ServiceConfig): Promise<void> {
  recordLocalSuccess();

  if (config.useSharedCircuit) {
    recordSharedSuccess().catch((e) =>
      console.warn("[ChartService] Shared success record failed:", e)
    );
  }
}

async function recordFailure(
  config: ServiceConfig
): Promise<{ circuitOpened: boolean; retryAfterMs?: number }> {
  const localResult = recordLocalFailure();

  if (config.useSharedCircuit) {
    recordSharedFailure().catch((e) =>
      console.warn("[ChartService] Shared failure record failed:", e)
    );
  }

  return localResult;
}

// ─────────────────────────────────────────────────────────────
// 메인 서비스 함수
// ─────────────────────────────────────────────────────────────

/**
 * 차트 데이터 조회 (통합 진입점)
 *
 * 흐름:
 * 0. Abort 체크 → 이미 취소된 요청이면 즉시 반환
 * 1. 서킷브레이커 체크 → open이면 캐시/stale 반환
 * 2. 8050 쿨다운 체크 → active면 캐시/stale 반환
 * 3. 캐시 확인 → 유효하면 즉시 반환
 * 4. Rate Limiter 큐 진입
 * 5. 업스트림 호출 (dedupe + retry + backoff)
 * 6. 실패 시 stale fallback 시도
 * 7. 모든 과정에서 구조화 로깅
 */
export async function fetchChartData(
  params: ChartRequestParams,
  config: Partial<ServiceConfig> = {}
): Promise<ChartApiResponse> {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const { symbol, timeframe, minuteScope, limit, signal } = params;
  const requestId = generateRequestId();
  const startTime = Date.now();
  const cacheKey = buildChartCacheKey(params);

  // ─────────────────────────────────────────────────────────
  // 0. Abort 체크 (요청 시작 전)
  // ─────────────────────────────────────────────────────────
  if (signal?.aborted) {
    return buildAbortedResponse(
      { symbol, timeframe, minuteScope, requestId, cacheKey },
      startTime
    );
  }

  // 로그 시작
  logChartRequest(symbol, timeframe, minuteScope, requestId);

  // 기본 메타 정보
  const baseMeta: Omit<ChartMeta, "isStale" | "cachedAt" | "source"> = {
    symbol,
    timeframe,
    minuteScope,
    requestId,
    cacheKey,
  };

  // ─────────────────────────────────────────────────────────
  // 1. 서킷브레이커 체크
  // ─────────────────────────────────────────────────────────
  const circuitCheck = await canMakeRequest(cfg);
  if (!circuitCheck.allowed) {
    logCircuitOpen(requestId, symbol, timeframe, {
      minuteScope,
      retryAfterMs: circuitCheck.retryAfterMs ?? 30_000,
    });

    // stale fallback 시도
    const stale = await getLastSuccess(params);
    if (stale) {
      logStaleFallback(requestId, symbol, timeframe, {
        minuteScope,
        cacheAge: stale.ageMs,
        originalError: "Circuit breaker open",
      });

      return buildStaleResponse(
        stale.data,
        baseMeta,
        stale.cachedAt,
        "CIRCUIT_OPEN",
        circuitCheck.retryAfterMs,
        startTime,
        limit ?? cfg.defaultLimit
      );
    }

    return buildErrorResponse(
      baseMeta,
      "CIRCUIT_OPEN",
      "서비스가 일시적으로 불안정합니다. 잠시 후 다시 시도해주세요.",
      circuitCheck.retryAfterMs,
      startTime
    );
  }

  // ─────────────────────────────────────────────────────────
  // 2. 8050 쿨다운 체크
  // ─────────────────────────────────────────────────────────
  if (is8050CooldownActive()) {
    const stale = await getLastSuccess(params);
    if (stale) {
      return buildStaleResponse(
        stale.data,
        baseMeta,
        stale.cachedAt,
        "8050",
        30_000,
        startTime,
        limit ?? cfg.defaultLimit
      );
    }

    return buildErrorResponse(
      baseMeta,
      "8050",
      "API 접근이 일시적으로 제한되었습니다. 잠시 후 다시 시도해주세요.",
      30_000,
      startTime
    );
  }

  // ─────────────────────────────────────────────────────────
  // 3. 캐시 확인
  // ─────────────────────────────────────────────────────────
  const cached = await getFromCache(params);
  if (cached && !cached.isStale) {
    const durationMs = Date.now() - startTime;
    logChartCacheHit(requestId, symbol, timeframe, {
      minuteScope,
      cacheAge: Date.now() - cached.cachedAt,
      isStale: false,
    });
    logChartSuccess(requestId, symbol, timeframe, {
      minuteScope,
      durationMs,
      source: "cache",
      cacheAge: Date.now() - cached.cachedAt,
      candleCount: cached.data.length,
    });

    return {
      data: applyLimit(cached.data, limit ?? cfg.defaultLimit),
      meta: {
        ...baseMeta,
        isStale: false,
        cachedAt: new Date(cached.cachedAt).toISOString(),
        source: "cache",
        durationMs,
      },
      error: null,
    };
  }

  // ─────────────────────────────────────────────────────────
  // 4. Rate Limiter + 업스트림 호출
  // ─────────────────────────────────────────────────────────
  try {
    const executeRequest = async (): Promise<Candle[]> => {
      const result = await dedupeChartRequest(params, async () => {
        const { data, retryCount } = await fetchWithRetry(params, requestId);
        if (retryCount > 0) {
          console.info(`[ChartService] Success after ${retryCount} retries for ${symbol}/${timeframe}`);
        }
        await recordSuccess(cfg);
        return data;
      });
      return result.data;
    };

    let data: Candle[];

    if (cfg.useRateLimiter) {
      // Rate Limiter를 통해 실행
      data = await executeWithRateLimit("chart", executeRequest, {
        timeoutMs: 30_000,
      });
    } else {
      data = await executeRequest();
    }

    const durationMs = Date.now() - startTime;
    logChartSuccess(requestId, symbol, timeframe, {
      minuteScope,
      durationMs,
      source: "fresh",
      candleCount: data.length,
    });

    return {
      data: applyLimit(data, limit ?? cfg.defaultLimit),
      meta: {
        ...baseMeta,
        isStale: false,
        cachedAt: new Date().toISOString(),
        source: "fresh",
        durationMs,
      },
      error: null,
    };
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const errorCode = toChartErrorCode(error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const policy = getErrorPolicy(errorCode);

    // ─────────────────────────────────────────────────────────
    // ABORTED 에러: 실패 기록/stale fallback 없이 즉시 반환
    // ─────────────────────────────────────────────────────────
    if (errorCode === "ABORTED") {
      return buildAbortedResponse(baseMeta, startTime);
    }

    // 실패 기록 (ABORTED 제외)
    const circuitResult = await recordFailure(cfg);

    logChartError(requestId, symbol, timeframe, {
      minuteScope,
      durationMs,
      errorCode,
      errorMessage,
      circuitState: getLocalCircuitStatus().state,
    });

    // 운영 알림 (8050, 서킷 오픈)
    recordErrorAndAlert({
      params,
      errorCode,
      requestId,
      errorMessage,
      cooldownUntil: circuitResult.retryAfterMs
        ? new Date(Date.now() + circuitResult.retryAfterMs).toISOString()
        : undefined,
      circuitState: getLocalCircuitStatus().state,
    }).catch((e) => console.warn("[OpsAlert] Error:", e));

    if (circuitResult.circuitOpened) {
      alertCircuitOpen({
        key: "__global__",
        failureCount: getLocalCircuitStatus().failureCount,
        retryAfterMs: circuitResult.retryAfterMs,
      }).catch((e) => console.warn("[OpsAlert] Circuit alert error:", e));
    }

    // ─────────────────────────────────────────────────────────
    // 5. Stale fallback 시도
    // ─────────────────────────────────────────────────────────
    const stale = await getLastSuccess(params);
    if (stale) {
      logStaleFallback(requestId, symbol, timeframe, {
        minuteScope,
        cacheAge: stale.ageMs,
        originalError: errorMessage,
      });

      const retryAfterMs = circuitResult.circuitOpened
        ? circuitResult.retryAfterMs
        : policy.retryAfterMs;

      return buildStaleResponse(
        stale.data,
        baseMeta,
        stale.cachedAt,
        errorCode,
        retryAfterMs,
        startTime,
        limit ?? cfg.defaultLimit
      );
    }

    // stale도 없으면 에러 응답
    return buildErrorResponse(
      baseMeta,
      errorCode,
      getErrorMessage(errorCode),
      policy.retryAfterMs,
      startTime
    );
  }
}

// ─────────────────────────────────────────────────────────────
// 응답 빌더
// ─────────────────────────────────────────────────────────────

function buildStaleResponse(
  data: Candle[],
  baseMeta: Omit<ChartMeta, "isStale" | "cachedAt" | "source">,
  cachedAt: number,
  errorCode: ChartErrorCode,
  retryAfterMs: number | undefined,
  startTime: number,
  limit: number
): ChartApiResponse {
  const policy = getErrorPolicy(errorCode);

  return {
    data: applyLimit(data, limit),
    meta: {
      ...baseMeta,
      isStale: true,
      cachedAt: new Date(cachedAt).toISOString(),
      source: "stale_fallback",
      durationMs: Date.now() - startTime,
    },
    error: {
      code: errorCode,
      message: getErrorMessage(errorCode) + " 이전 데이터를 표시합니다.",
      retryAfterMs,
      cooldownUntil: retryAfterMs
        ? new Date(Date.now() + retryAfterMs).toISOString()
        : undefined,
      isRetryable: policy.isRetryable,
    },
  };
}

function buildErrorResponse(
  baseMeta: Omit<ChartMeta, "isStale" | "cachedAt" | "source">,
  errorCode: ChartErrorCode,
  message: string,
  retryAfterMs: number | undefined,
  startTime: number
): ChartApiResponse {
  const policy = getErrorPolicy(errorCode);

  return {
    data: null,
    meta: {
      ...baseMeta,
      isStale: false,
      cachedAt: null,
      source: "fresh",
      durationMs: Date.now() - startTime,
    },
    error: {
      code: errorCode,
      message,
      retryAfterMs,
      cooldownUntil: retryAfterMs
        ? new Date(Date.now() + retryAfterMs).toISOString()
        : undefined,
      isRetryable: policy.isRetryable,
    },
  };
}

/**
 * Abort 응답 빌더 (재시도 안 함)
 */
function buildAbortedResponse(
  baseMeta: Omit<ChartMeta, "isStale" | "cachedAt" | "source">,
  startTime: number
): ChartApiResponse {
  return {
    data: null,
    meta: {
      ...baseMeta,
      isStale: false,
      cachedAt: null,
      source: "fresh",
      durationMs: Date.now() - startTime,
    },
    error: {
      code: "ABORTED",
      message: "요청이 취소되었습니다.",
      isRetryable: false,
    },
  };
}

// ─────────────────────────────────────────────────────────────
// 유틸리티
// ─────────────────────────────────────────────────────────────

function applyLimit(data: Candle[], limit: number): Candle[] {
  if (data.length <= limit) {
    return data;
  }
  return data.slice(-limit);
}

function getErrorMessage(code: ChartErrorCode): string {
  switch (code) {
    case "8050":
      return "API 접근이 일시적으로 제한되었습니다.";
    case "UPSTREAM_TIMEOUT":
      return "데이터 서버 응답이 지연되고 있습니다.";
    case "RATE_LIMIT":
      return "요청이 너무 많습니다.";
    case "CIRCUIT_OPEN":
      return "서비스가 일시적으로 불안정합니다.";
    case "TOKEN_ERROR":
      return "인증 오류가 발생했습니다. 페이지를 새로고침해주세요.";
    case "NO_DATA":
      return "해당 종목의 차트 데이터가 없습니다.";
    case "QUEUE_TIMEOUT":
      return "요청 대기 시간이 초과되었습니다.";
    case "ABORTED":
      return "요청이 취소되었습니다.";
    default:
      return "차트 데이터를 불러오는 중 오류가 발생했습니다.";
  }
}

// ─────────────────────────────────────────────────────────────
// 편의 함수
// ─────────────────────────────────────────────────────────────

/**
 * 분봉 데이터 조회
 */
export async function fetchMinuteChartData(
  symbol: string,
  minuteScope: MinuteScope = "1",
  limit = 200
): Promise<ChartApiResponse> {
  return fetchChartData({
    symbol,
    timeframe: "MINUTE",
    minuteScope,
    limit,
  });
}

/**
 * 일봉 데이터 조회
 */
export async function fetchDailyChartData(
  symbol: string,
  limit = 200
): Promise<ChartApiResponse> {
  return fetchChartData({
    symbol,
    timeframe: "DAY",
    limit,
  });
}

/**
 * 현재 서비스 상태 조회 (디버깅/모니터링용)
 */
export async function getChartServiceStatus() {
  return {
    circuitBreaker: getLocalCircuitStatus(),
    is8050CooldownActive: is8050CooldownActive(),
    isMarketOpen: isMarketOpen(),
    cacheTtlMs: getTtl(),
    queueStatus: getQueueStatus("chart"),
    isRedisConnected: await isRedisConnected(),
  };
}
