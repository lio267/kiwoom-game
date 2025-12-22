// 서버 전용 모듈 - 클라이언트에서 import 시 빌드 에러 발생
import "server-only";

import axios from "axios";
import https from "https";
import dns from "dns";
import os from "os";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom-server";
import {
  ensureKiwoomAccessToken,
  ensureServerKiwoomAccessToken,
} from "@/lib/kiwoom/token";
import { getKiwoomEndpoint, KiwoomTR } from "./endpoint-map";
import { isKiwoomSuccessCode, KiwoomApiError, isIpRestrictionError } from "./kiwoom-error";

const MAX_RETRY = 3;
const REQUEST_TIMEOUT_MS = 10_000; // 10초 타임아웃

// ─────────────────────────────────────────────────────────────
// IPv4 강제 HTTPS Agent (EIP는 IPv4이므로 반드시 IPv4로 나가야 함)
// ─────────────────────────────────────────────────────────────

/**
 * IPv4 강제 HTTPS Agent
 * - keepAlive: 연결 재사용
 * - family: 4 (IPv4 강제)
 *
 * https.Agent의 lookup 옵션을 사용하여 DNS 조회 시 IPv4만 사용하도록 강제
 * EIP가 IPv4이므로 반드시 IPv4로 나가야 8050 에러 방지
 */
const ipv4HttpsAgent = new https.Agent({
  keepAlive: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  lookup: ((hostname: string, options: any, callback: any) => {
    // IPv4 강제: family: 4로 설정하면 항상 IPv4 주소 반환
    dns.lookup(hostname, { ...options, family: 4 }, callback);
  }) as typeof dns.lookup,
});

// ─────────────────────────────────────────────────────────────
// 요청 로깅 유틸리티
// ─────────────────────────────────────────────────────────────

interface KiwoomRequestLog {
  _type: "kiwoom_request";
  clientRequestId?: string;  // 클라이언트에서 전달받은 요청 ID
  internalRequestId: string; // 내부 생성 요청 ID
  tr: string;
  path: string;
  method: "POST";
  timestamp: string;
  hostname: string;
  nodeEnv: string | undefined;
  serverHostname: string;
  awsRegion: string | undefined;
  resolvedIp?: string;
  family?: number;
  attempt: number;
  timeout: number;
}

interface KiwoomResponseLog {
  _type: "kiwoom_response";
  clientRequestId?: string;  // 클라이언트에서 전달받은 요청 ID
  internalRequestId: string; // 내부 생성 요청 ID
  tr: string;
  status: "success" | "error";
  durationMs: number;
  returnCode?: number | string;
  errorMessage?: string;
  errorCode?: string | number;
  is8050?: boolean;
  timestamp: string;
}

function generateRequestId(): string {
  return `kw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function resolveKiwoomIp(): Promise<{ ip: string; family: number } | null> {
  try {
    return await new Promise((resolve, reject) => {
      dns.lookup("api.kiwoom.com", { family: 4 }, (err, address, family) => {
        if (err) reject(err);
        else resolve({ ip: address, family });
      });
    });
  } catch {
    return null;
  }
}

function logKiwoomRequest(log: KiwoomRequestLog): void {
  console.log(JSON.stringify(log));
}

function logKiwoomResponse(log: KiwoomResponseLog): void {
  console.log(JSON.stringify(log));
}

// ─────────────────────────────────────────────────────────────
// 8050 Global Cooldown (30분 ~ 60분)
// ─────────────────────────────────────────────────────────────
const COOLDOWN_8050_MS = 30 * 60_000; // 30분 기본 (이전: 30초)
const COOLDOWN_8050_MAX_MS = 60 * 60_000; // 60분 최대
let globalCooldownUntil = 0;
let consecutive8050Count = 0; // 연속 8050 횟수

export function is8050CooldownActive(): boolean {
  return Date.now() < globalCooldownUntil;
}

export function get8050CooldownRemainingMs(): number {
  const remaining = globalCooldownUntil - Date.now();
  return remaining > 0 ? remaining : 0;
}

export function get8050CooldownUntil(): number {
  return globalCooldownUntil;
}

function activate8050Cooldown() {
  consecutive8050Count += 1;
  // 연속 발생 시 쿨다운 증가: 30분 → 45분 → 60분
  const cooldownMs = Math.min(
    COOLDOWN_8050_MS * (1 + (consecutive8050Count - 1) * 0.5),
    COOLDOWN_8050_MAX_MS
  );
  globalCooldownUntil = Date.now() + cooldownMs;
  console.warn(`[Kiwoom] 8050 cooldown activated (${Math.round(cooldownMs / 60_000)}min) until ${new Date(globalCooldownUntil).toISOString()}`);
}

export function reset8050CooldownCount() {
  // 성공적인 요청 후 연속 횟수 리셋
  consecutive8050Count = 0;
}

// ─────────────────────────────────────────────────────────────
// Simple Rate Limiter (chart/theme 전용)
// ─────────────────────────────────────────────────────────────
type RateLimitCategory = "chart" | "theme";

const RATE_LIMIT_INTERVALS: Record<RateLimitCategory, number> = {
  chart: 500,   // 500ms (2 req/sec)
  theme: 1000,  // 1000ms (1 req/sec)
};

const lastRequestTime: Record<RateLimitCategory, number> = {
  chart: 0,
  theme: 0,
};

async function applyRateLimit(category: RateLimitCategory): Promise<void> {
  const minInterval = RATE_LIMIT_INTERVALS[category];
  const now = Date.now();
  const elapsed = now - lastRequestTime[category];

  if (elapsed < minInterval) {
    const delay = minInterval - elapsed;
    await sleep(delay);
  }

  lastRequestTime[category] = Date.now();
}

/**
 * Rate-limited fetch for chart/theme TR
 */
export async function kiwoomFetchWithRateLimit<T>(
  tr: KiwoomTR,
  body: Record<string, unknown>,
  category: RateLimitCategory,
  options: KiwoomFetchOptions = {}
): Promise<T> {
  // 취소 체크
  if (options.signal?.aborted) {
    const err = new Error("Request aborted before rate limit");
    err.name = "AbortError";
    throw err;
  }

  await applyRateLimit(category);

  // Rate limit 대기 후 다시 취소 체크
  if (options.signal?.aborted) {
    const err = new Error("Request aborted during rate limit wait");
    err.name = "AbortError";
    throw err;
  }

  return kiwoomFetch<T>(tr, body, options);
}

// Mock API URL - only used when NEXT_PUBLIC_KIWOOM_USE_MOCK=true
const MOCK_API_BASE_URL =
  process.env.NEXT_PUBLIC_KIWOOM_MOCK_API_URL ?? "https://mockapi.kiwoom.com";
const SHOULD_USE_MOCK = process.env.NEXT_PUBLIC_KIWOOM_USE_MOCK === "true";

const resolveBaseUrl = () =>
  SHOULD_USE_MOCK ? MOCK_API_BASE_URL : KIWOOM_API_BASE_URL;

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

type KiwoomFetchOptions = {
  retryOnRateLimit?: boolean;
  timeout?: number;
  /** AbortSignal for request cancellation */
  signal?: AbortSignal;
  /** Client request ID for correlation (passed from API route) */
  clientRequestId?: string;
};

/**
 * AbortController with timeout
 * Combines external signal with internal timeout
 */
function createTimeoutSignal(
  timeoutMs: number,
  externalSignal?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  let timeoutId: NodeJS.Timeout | null = null;

  // Timeout 설정
  timeoutId = setTimeout(() => {
    controller.abort(new Error("Request timeout"));
  }, timeoutMs);

  // 외부 signal 연결
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      const onAbort = () => controller.abort(externalSignal.reason);
      externalSignal.addEventListener("abort", onAbort);
      // cleanup에서 제거
      const originalCleanup = () => {
        if (timeoutId) clearTimeout(timeoutId);
        externalSignal.removeEventListener("abort", onAbort);
      };
      return { signal: controller.signal, cleanup: originalCleanup };
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      if (timeoutId) clearTimeout(timeoutId);
    },
  };
}

/**
 * Abort 에러인지 확인
 */
export function isAbortedError(error: unknown): boolean {
  if (error instanceof DOMException && error.name === "AbortError") return true;
  if (error instanceof Error && error.name === "AbortError") return true;
  if (axios.isCancel(error)) return true;
  return false;
}

/**
 * 환경 정보를 포함한 에러 로깅
 */
function logKiwoomError(
  context: string,
  error: unknown,
  extra?: Record<string, unknown>
) {
  const isServer = typeof window === "undefined";
  const env = isServer ? "server" : "client";

  console.error(`[Kiwoom/${env}] ${context}`, {
    error: error instanceof Error ? error.message : String(error),
    code: (error as KiwoomApiError)?.code,
    errorType: (error as KiwoomApiError)?.errorType,
    isRetryable: (error as KiwoomApiError)?.isRetryable,
    timestamp: new Date().toISOString(),
    ...extra,
  });
}

export async function kiwoomFetch<T>(
  tr: KiwoomTR,
  body?: Record<string, unknown>,
  options: KiwoomFetchOptions = {}
): Promise<T> {
  const internalRequestId = generateRequestId();
  const clientRequestId = options.clientRequestId;
  const startTime = Date.now();

  // 이미 취소된 요청인지 먼저 확인
  if (options.signal?.aborted) {
    const err = new Error("Request aborted before start");
    err.name = "AbortError";
    throw err;
  }

  // 8050 쿨다운 체크 - 쿨다운 중이면 즉시 거부
  if (is8050CooldownActive()) {
    const remaining = Math.ceil((globalCooldownUntil - Date.now()) / 1000);
    throw new KiwoomApiError(
      `8050 cooldown active (${remaining}s remaining)`,
      8050
    );
  }

  const endpoint = getKiwoomEndpoint(tr);
  let attempt = 0;
  const isServer = typeof window === "undefined";
  const timeout = options.timeout ?? REQUEST_TIMEOUT_MS;
  const getToken = (force = false) =>
    isServer
      ? ensureServerKiwoomAccessToken(force)
      : ensureKiwoomAccessToken(force);
  let token = await getToken();

  // AbortController with timeout (8-12초 강제 타임아웃)
  const HARD_TIMEOUT_MS = Math.min(timeout, 10_000); // 최대 10초
  const { signal: combinedSignal, cleanup } = createTimeoutSignal(
    HARD_TIMEOUT_MS,
    options.signal
  );

  // DNS 미리 조회 (IPv4 강제)
  const dnsResult = await resolveKiwoomIp();

  try {
    while (attempt < MAX_RETRY) {
      // 매 시도마다 abort 체크
      if (combinedSignal.aborted) {
        const err = new Error("Request aborted");
        err.name = "AbortError";
        throw err;
      }

      // 요청 로그 (IPv4 강제 확인 포함)
      logKiwoomRequest({
        _type: "kiwoom_request",
        clientRequestId,
        internalRequestId,
        tr: endpoint.id,
        path: endpoint.path,
        method: "POST",
        timestamp: new Date().toISOString(),
        hostname: "api.kiwoom.com",
        nodeEnv: process.env.NODE_ENV,
        serverHostname: os.hostname(),
        awsRegion: process.env.AWS_REGION,
        resolvedIp: dnsResult?.ip,
        family: dnsResult?.family,
        attempt,
        timeout: HARD_TIMEOUT_MS,
      });

      try {
        const { data } = await axios.post<T>(
          `${resolveBaseUrl()}${endpoint.path}`,
          body ?? {},
          {
            headers: {
              "Content-Type": "application/json;charset=UTF-8",
              Authorization: `Bearer ${token}`,
              "api-id": endpoint.id,
              "X-Request-Id": internalRequestId,
              ...(clientRequestId && { "X-Client-Request-Id": clientRequestId }),
            },
            timeout: HARD_TIMEOUT_MS,
            signal: combinedSignal,
            // IPv4 강제 HTTPS Agent 사용 (EIP와 일치시키기 위함)
            httpsAgent: ipv4HttpsAgent,
          }
        );

        const returnCode = (data as { return_code?: number | string } | null)
          ?.return_code;
        if (!isKiwoomSuccessCode(returnCode)) {
          // 응답 에러 로그
          logKiwoomResponse({
            _type: "kiwoom_response",
            clientRequestId,
            internalRequestId,
            tr: endpoint.id,
            status: "error",
            durationMs: Date.now() - startTime,
            returnCode,
            errorMessage: (data as { return_msg?: string } | null)?.return_msg,
            is8050: returnCode === 8050 || returnCode === "8050",
            timestamp: new Date().toISOString(),
          });
          throw new KiwoomApiError(
            (data as { return_msg?: string } | null)?.return_msg ||
              "Kiwoom API error",
            returnCode
          );
        }

        // 성공 로그
        logKiwoomResponse({
          _type: "kiwoom_response",
          clientRequestId,
          internalRequestId,
          tr: endpoint.id,
          status: "success",
          durationMs: Date.now() - startTime,
          returnCode,
          timestamp: new Date().toISOString(),
        });

        // 성공 시 8050 연속 카운트 리셋
        reset8050CooldownCount();

        return data;
      } catch (error: unknown) {
        // Abort 에러 - 즉시 throw (재시도 안 함)
        if (isAbortedError(error)) {
          throw error;
        }

        // 8050 에러 (IP 기반 제한) - 쿨다운 활성화 후 즉시 throw
        if (isIpRestrictionError(error)) {
          activate8050Cooldown();
          logKiwoomResponse({
            _type: "kiwoom_response",
            clientRequestId,
            internalRequestId,
            tr: endpoint.id,
            status: "error",
            durationMs: Date.now() - startTime,
            errorCode: 8050,
            errorMessage: (error as Error)?.message,
            is8050: true,
            timestamp: new Date().toISOString(),
          });
          logKiwoomError("IP restriction error (8050) - cooldown activated", error, {
            tr: endpoint.id,
            path: endpoint.path,
            attempt,
            cooldownUntil: new Date(globalCooldownUntil).toISOString(),
            resolvedIp: dnsResult?.ip,
            family: dnsResult?.family,
          });
          throw error;
        }

        if (error instanceof KiwoomApiError) {
          // 토큰 관련 에러 (8005, 8001) - 토큰 갱신 후 재시도
          if (error.errorType === "token" && error.isRetryable && attempt < MAX_RETRY - 1) {
            logKiwoomError(`Token error (${error.code}). Refreshing...`, error, {
              tr: endpoint.id,
              attempt,
            });
            attempt += 1;
            token = await getToken(true);
            continue;
          }
        }

        const status = (error as { response?: { status?: number } })?.response
          ?.status;

        if (status === 401) {
          attempt += 1;
          token = await getToken(true);
          continue;
        }

        if (
          status === 429 &&
          options.retryOnRateLimit !== false &&
          attempt < MAX_RETRY - 1
        ) {
          const delay = Math.min(15_000, 1_000 * Math.pow(3, attempt));
          logKiwoomError(`Rate limit (429). Retrying in ${delay / 1000}s`, error, {
            tr: endpoint.id,
            attempt,
          });
          await sleep(delay);
          attempt += 1;
          continue;
        }

        if (status === 429 && options.retryOnRateLimit === false) {
          throw error;
        }

        // 타임아웃 에러
        if (axios.isAxiosError(error) && error.code === "ECONNABORTED") {
          logKiwoomError(`Request timeout (${HARD_TIMEOUT_MS}ms)`, error, {
            tr: endpoint.id,
            attempt,
          });
        }

        throw error;
      }
    }

    throw new KiwoomApiError("Kiwoom request retry limit exceeded.");
  } finally {
    // 타임아웃/abort 리스너 정리
    cleanup();
  }
}
