import axios from "axios";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom";
import {
  ensureKiwoomAccessToken,
  ensureServerKiwoomAccessToken,
} from "@/lib/kiwoom/token";
import { getKiwoomEndpoint, KiwoomTR } from "./endpoint-map";
import { isKiwoomSuccessCode, KiwoomApiError } from "./kiwoom-error";

const MAX_RETRY = 3;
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
};

export async function kiwoomFetch<T>(
  tr: KiwoomTR,
  body?: Record<string, unknown>,
  options: KiwoomFetchOptions = {}
): Promise<T> {
  const endpoint = getKiwoomEndpoint(tr);
  let attempt = 0;
  const isServer = typeof window === "undefined";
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
      if (error instanceof KiwoomApiError) {
        const numericCode =
          typeof error.code === "string" || typeof error.code === "number"
            ? Number(error.code)
            : undefined;

        // 토큰 관련 에러 - 토큰 갱신 후 재시도
        // 8005: 토큰 무효, 8050: 지정단말기 인증 실패, 8001: 앱키 검증 실패
        const TOKEN_ERROR_CODES = [8005, 8050, 8001];
        if (numericCode && TOKEN_ERROR_CODES.includes(numericCode) && attempt < MAX_RETRY - 1) {
          console.warn(`[Kiwoom] Auth error (${numericCode}). Refreshing token and retrying...`);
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
        console.warn(
          `[Kiwoom] 429 rate limit. retrying in ${delay / 1000}s (attempt ${
            attempt + 1
          })`
        );
        await sleep(delay);
        attempt += 1;
        continue;
      }

      if (status === 429 && options.retryOnRateLimit === false) {
        throw error;
      }

      throw error;
    }
  }

  throw new KiwoomApiError("Kiwoom request retry limit exceeded.");
}
