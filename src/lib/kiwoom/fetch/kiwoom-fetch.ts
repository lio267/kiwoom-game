import axios from "axios";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom";
import {
  ensureKiwoomAccessToken,
  ensureServerKiwoomAccessToken,
} from "@/lib/kiwoom/token";
import { getKiwoomEndpoint, KiwoomTR } from "./endpoint-map";
import { isKiwoomSuccessCode, KiwoomApiError, isIpRestrictionError } from "./kiwoom-error";

const MAX_RETRY = 3;
const REQUEST_TIMEOUT_MS = 10_000; // 10초 타임아웃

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
};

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
  const endpoint = getKiwoomEndpoint(tr);
  let attempt = 0;
  const isServer = typeof window === "undefined";
  const timeout = options.timeout ?? REQUEST_TIMEOUT_MS;
  const getToken = (force = false) =>
    isServer
      ? ensureServerKiwoomAccessToken(force)
      : ensureKiwoomAccessToken(force);
  let token = await getToken();

  while (attempt < MAX_RETRY) {
    try {
      const { data } = await axios.post<T>(
        `${resolveBaseUrl()}${endpoint.path}`,
        body ?? {},
        {
          headers: {
            "Content-Type": "application/json;charset=UTF-8",
            Authorization: `Bearer ${token}`,
            "api-id": endpoint.id,
          },
          timeout,
        }
      );

      const returnCode = (data as { return_code?: number | string } | null)
        ?.return_code;
      if (!isKiwoomSuccessCode(returnCode)) {
        throw new KiwoomApiError(
          (data as { return_msg?: string } | null)?.return_msg ||
            "Kiwoom API error",
          returnCode
        );
      }

      return data;
    } catch (error: unknown) {
      // 8050 에러 (IP 기반 제한) - 재시도 무의미, 즉시 throw
      if (isIpRestrictionError(error)) {
        logKiwoomError("IP restriction error (8050)", error, {
          tr: endpoint.id,
          path: endpoint.path,
          attempt,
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
        logKiwoomError(`Request timeout (${timeout}ms)`, error, {
          tr: endpoint.id,
          attempt,
        });
      }

      throw error;
    }
  }

  throw new KiwoomApiError("Kiwoom request retry limit exceeded.");
}
