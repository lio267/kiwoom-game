/**
 * 차트 API Route (Singleflight 보장)
 *
 * 모든 차트 요청의 단일 진입점:
 * - 같은 캐시 키는 API Route 레벨에서 1회만 업스트림 호출
 * - 쿼리 파라미터 정규화 (동일 요청 → 동일 키)
 * - chart-service 통합 (캐시, 서킷브레이커, rate limiter)
 */

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { fetchChartData } from "@/lib/chart/chart-service";
import {
  buildChartCacheKey,
  type ChartRequestParams,
  type ChartApiResponse,
} from "@/lib/chart/chart-types";
import type { ChartTimeframe, MinuteScope } from "@/types";

// ─────────────────────────────────────────────────────────────
// 디버그 로깅 (DEBUG_CHART_CALLS=1 로 활성화)
// ─────────────────────────────────────────────────────────────
const DEBUG_ENABLED = process.env.DEBUG_CHART_CALLS === "1" || process.env.NODE_ENV === "development";

function debugLog(message: string, data?: Record<string, unknown>): void {
  if (!DEBUG_ENABLED) return;
  const timestamp = new Date().toISOString();
  console.log(`[ChartAPI:${timestamp}] ${message}`, data ? JSON.stringify(data) : "");
}

// ─────────────────────────────────────────────────────────────
// API Route 레벨 Singleflight (In-flight 요청 병합)
// ─────────────────────────────────────────────────────────────

const inflightRequests = new Map<string, Promise<ChartApiResponse>>();

/**
 * 동일 키 요청 병합
 * - 같은 캐시 키로 동시에 요청이 들어오면 하나의 Promise 공유
 * - chart-service의 dedupeChartRequest와 중첩이지만, API Route 레벨에서 한 번 더 보장
 */
async function singleflightFetch(
  params: ChartRequestParams
): Promise<ChartApiResponse> {
  const key = buildChartCacheKey(params);

  // 이미 진행 중인 요청이 있으면 공유
  const existing = inflightRequests.get(key);
  if (existing) {
    debugLog("Singleflight HIT - sharing inflight request", { key, symbol: params.symbol, timeframe: params.timeframe });
    return existing;
  }

  // 새 요청 시작
  debugLog("Singleflight MISS - starting new request", { key, symbol: params.symbol, timeframe: params.timeframe, inflightCount: inflightRequests.size });
  const startTime = Date.now();

  const promise = fetchChartData(params)
    .then((response) => {
      const duration = Date.now() - startTime;
      debugLog("Request completed", {
        key,
        symbol: params.symbol,
        duration: `${duration}ms`,
        source: response.meta.source,
        hasError: !!response.error,
        errorCode: response.error?.code,
      });
      return response;
    })
    .finally(() => {
      inflightRequests.delete(key);
    });

  inflightRequests.set(key, promise);
  return promise;
}

// ─────────────────────────────────────────────────────────────
// 쿼리 파라미터 정규화
// ─────────────────────────────────────────────────────────────

const VALID_TIMEFRAMES = new Set(["MINUTE", "DAY", "WEEK", "MONTH", "YEAR"]);
const VALID_MINUTE_SCOPES = new Set(["1", "3", "5", "10", "15", "30", "60"]);

function normalizeParams(
  symbol: string,
  searchParams: URLSearchParams
): ChartRequestParams | { error: string } {
  // 종목 코드 정규화 (6자리 숫자)
  const normalizedSymbol = symbol.replace(/\D/g, "").padStart(6, "0");
  if (normalizedSymbol.length !== 6) {
    return { error: "Invalid symbol format" };
  }

  // timeframe 정규화
  let timeframe = (searchParams.get("timeframe") ?? "DAY").toUpperCase();
  // 별칭 처리: day -> DAY, daily -> DAY, etc.
  const timeframeAliases: Record<string, ChartTimeframe> = {
    DAILY: "DAY",
    D: "DAY",
    WEEKLY: "WEEK",
    W: "WEEK",
    MONTHLY: "MONTH",
    M: "MONTH",
    YEARLY: "YEAR",
    Y: "YEAR",
    MIN: "MINUTE",
  };
  if (timeframeAliases[timeframe]) {
    timeframe = timeframeAliases[timeframe];
  }
  if (!VALID_TIMEFRAMES.has(timeframe)) {
    return { error: `Invalid timeframe: ${timeframe}` };
  }

  // minuteScope 정규화
  let minuteScope: MinuteScope | undefined;
  if (timeframe === "MINUTE") {
    const scopeParam = searchParams.get("minuteScope") ?? searchParams.get("scope") ?? "1";
    if (!VALID_MINUTE_SCOPES.has(scopeParam)) {
      return { error: `Invalid minuteScope: ${scopeParam}` };
    }
    minuteScope = scopeParam as MinuteScope;
  }

  // limit 정규화 (1-500, 기본 200)
  let limit = 200;
  const limitParam = searchParams.get("limit");
  if (limitParam) {
    const parsed = parseInt(limitParam, 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 500) {
      limit = parsed;
    }
  }

  // adjustType 정규화
  let adjustType: "0" | "1" = "1";
  const adjustParam = searchParams.get("adjustType") ?? searchParams.get("adjust");
  if (adjustParam === "0" || adjustParam === "false") {
    adjustType = "0";
  }

  // baseDate 정규화 (YYYYMMDD)
  let baseDate: string | undefined;
  const baseDateParam = searchParams.get("baseDate") ?? searchParams.get("date");
  if (baseDateParam) {
    const normalized = baseDateParam.replace(/\D/g, "");
    if (normalized.length === 8) {
      baseDate = normalized;
    }
  }

  return {
    symbol: normalizedSymbol,
    timeframe: timeframe as ChartTimeframe,
    minuteScope,
    limit,
    adjustType,
    baseDate,
  };
}

// ─────────────────────────────────────────────────────────────
// GET /api/chart/[symbol]
// ─────────────────────────────────────────────────────────────

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
): Promise<NextResponse<ChartApiResponse | { error: string }>> {
  const { symbol } = await params;
  const { searchParams } = request.nextUrl;

  // 클라이언트에서 전달한 요청 ID (로그 연동용)
  const clientRequestId = request.headers.get("x-request-id") ?? "unknown";

  // 요청 추적
  debugLog("Incoming request", {
    symbol,
    clientRequestId,
    timeframe: searchParams.get("timeframe"),
    minuteScope: searchParams.get("minuteScope"),
    userAgent: request.headers.get("user-agent")?.slice(0, 50),
    referer: request.headers.get("referer"),
  });

  // 파라미터 정규화
  const normalizedParams = normalizeParams(symbol, searchParams);
  if ("error" in normalizedParams) {
    debugLog("Parameter validation failed", { symbol, error: normalizedParams.error });
    return NextResponse.json(
      { error: normalizedParams.error },
      { status: 400 }
    );
  }

  try {
    // Singleflight 적용된 조회
    const response = await singleflightFetch(normalizedParams);

    // 캐시 헤더 설정
    const headers = new Headers();
    if (response.meta.source === "cache" || response.meta.source === "stale_fallback") {
      // 캐시된 데이터: 단시간 캐시 허용
      headers.set("Cache-Control", "public, max-age=5, stale-while-revalidate=10");
    } else {
      // fresh 데이터: 캐시 안 함 (서버에서 이미 캐싱)
      headers.set("Cache-Control", "no-cache");
    }
    headers.set("X-Chart-Source", response.meta.source);
    headers.set("X-Request-Id", response.meta.requestId);

    // 에러 응답 (데이터 없음)
    if (!response.data && response.error) {
      const status =
        response.error.code === "8050" ? 503 :
        response.error.code === "RATE_LIMIT" ? 429 :
        response.error.code === "TOKEN_ERROR" ? 401 :
        response.error.code === "ABORTED" ? 499 :
        500;

      return NextResponse.json(response, { status, headers });
    }

    return NextResponse.json(response, { headers });
  } catch (error) {
    console.error("[ChartAPI] Unexpected error:", error);
    return NextResponse.json(
      {
        data: null,
        meta: {
          symbol: normalizedParams.symbol,
          timeframe: normalizedParams.timeframe,
          minuteScope: normalizedParams.minuteScope,
          isStale: false,
          cachedAt: null,
          source: "fresh" as const,
          requestId: "error",
        },
        error: {
          code: "UNKNOWN" as const,
          message: "서버 오류가 발생했습니다.",
          isRetryable: true,
          retryAfterMs: 5000,
        },
      },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────────────────────
// 디버깅/모니터링용 상태 확인
// ─────────────────────────────────────────────────────────────

export async function HEAD(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "X-Inflight-Count": String(inflightRequests.size),
    },
  });
}
