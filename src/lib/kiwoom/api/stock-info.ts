/**
 * 키움 종목정보 리스트 API
 *
 * 중요: IPv4 강제 + 상세 로깅이 적용된 hardened client 사용
 * - EIP(IPv4)로만 egress 되도록 보장
 * - 모든 요청에 resolvedIp, family 로그 출력
 */
import "server-only";

import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom-server";
import { ensureServerKiwoomAccessToken } from "@/lib/kiwoom/token";
import { createHardenedAxiosClient, generateRequestId } from "@/lib/kiwoom/fetch/hardened-client";
import type { KiwoomStockInfoResponseDTO, StockInfoItem } from "@/types";
import { mapStockInfoRows } from "@/lib/mapper/stock.mapper";

/**
 * 키움 종목정보 리스트 REST 엔드포인트
 * TR: ka10099
 */
const STOCK_INFO_PATH = "/api/dostk/stkinfo";
const STOCK_LIST_MAX_RETRY = 3;
const STOCK_LIST_TOKEN_RETRY = 2;
const RATE_LIMIT_BACKOFF_BASE_MS = 1000;
const RATE_LIMIT_BACKOFF_MAX_MS = 15000;

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

// IPv4 강제 클라이언트
const stockInfoClient = createHardenedAxiosClient({
  baseURL: KIWOOM_API_BASE_URL,
  timeout: 15_000,
});

/**
 * 시장 코드
 * 0: 코스피, 10: 코스닥, 3: ELW, 8: ETF, 30: K-OTC ...
 */
export type MarketType = "0" | "10" | "3" | "8" | "30";

type FetchListOptions = {
  market?: MarketType;
  contYn?: "N" | "Y";
  nextKey?: string;
  clientRequestId?: string;
};

type FetchListResult = {
  data: StockInfoItem[];
  contYn: "N" | "Y";
  nextKey: string;
};

/**
 * 단일 호출 (연속조회 1회)
 */
export async function fetchStockInfoList(
  initialToken: string,
  { market = "0", contYn = "N", nextKey = "", clientRequestId }: FetchListOptions = {}
): Promise<FetchListResult> {
  if (!initialToken) {
    throw new Error("[Kiwoom] Access token is missing");
  }

  let token = initialToken;
  const internalRequestId = generateRequestId();

  console.log(JSON.stringify({
    _type: "kiwoom_stock_info",
    phase: "start",
    clientRequestId,
    internalRequestId,
    market,
    contYn,
    timestamp: new Date().toISOString(),
  }));

  tokenLoop: for (let tokenAttempt = 0; tokenAttempt < STOCK_LIST_TOKEN_RETRY; tokenAttempt++) {
    if (tokenAttempt > 0) {
      token = await ensureServerKiwoomAccessToken(true);
    }

    let attempt = 0;

    while (attempt < STOCK_LIST_MAX_RETRY) {
      try {
        const response = await stockInfoClient.post<KiwoomStockInfoResponseDTO>(
          STOCK_INFO_PATH,
          { mrkt_tp: market },
          {
            headers: {
              authorization: `Bearer ${token}`,
              "cont-yn": contYn,
              "next-key": nextKey,
              "api-id": "ka10099",
              "x-client-request-id": clientRequestId,
            },
          }
        );

        const payload = response.data;
        const returnCode = Number(payload.return_code ?? 0);

        if (returnCode === 8005 && tokenAttempt < STOCK_LIST_TOKEN_RETRY - 1) {
          console.warn(JSON.stringify({
            _type: "kiwoom_stock_info",
            phase: "token_refresh",
            clientRequestId,
            internalRequestId,
            returnCode,
            timestamp: new Date().toISOString(),
          }));
          continue tokenLoop;
        }

        if (returnCode !== 0) {
          console.error(JSON.stringify({
            _type: "kiwoom_stock_info",
            phase: "error",
            clientRequestId,
            internalRequestId,
            returnCode,
            errorMessage: payload.return_msg,
            is8050: returnCode === 8050,
            timestamp: new Date().toISOString(),
          }));

          throw new Error(
            `[Kiwoom] API error (${payload.return_code ?? "unknown"}): ${
              payload.return_msg || "Unknown Kiwoom error"
            }`
          );
        }

        // 응답 헤더에서 연속조회 정보 추출 (axios response headers)
        const contHeader = (response.headers["cont-yn"] ?? "N").toString().toUpperCase();
        const nextHeader = (response.headers["next-key"] ?? "").toString();

        console.log(JSON.stringify({
          _type: "kiwoom_stock_info",
          phase: "success",
          clientRequestId,
          internalRequestId,
          market,
          itemCount: payload.list?.length ?? 0,
          contYn: contHeader,
          timestamp: new Date().toISOString(),
        }));

        return {
          data: mapStockInfoRows(payload.list),
          contYn: contHeader === "Y" ? "Y" : "N",
          nextKey: nextHeader,
        };
      } catch (error: unknown) {
        // Rate limit (429) 처리
        const status = (error as { response?: { status?: number } })?.response?.status;

        if (status === 429 && attempt < STOCK_LIST_MAX_RETRY - 1) {
          const delay = Math.min(
            RATE_LIMIT_BACKOFF_MAX_MS,
            RATE_LIMIT_BACKOFF_BASE_MS * Math.pow(3, attempt)
          );
          console.warn(JSON.stringify({
            _type: "kiwoom_stock_info",
            phase: "rate_limit",
            clientRequestId,
            internalRequestId,
            attempt,
            delayMs: delay,
            timestamp: new Date().toISOString(),
          }));
          await sleep(delay);
          attempt += 1;
          continue;
        }

        throw error;
      }
    }
  }

  throw new Error("[Kiwoom] Stock list request retry limit exceeded.");
}

type FetchAllOptions = {
  markets?: MarketType[];
  delayMs?: number;
  clientRequestId?: string;
};

/**
 * 여러 시장(코스피/코스닥 등)에 대해 연속조회 돌면서 전체 종목 리스트 가져오기
 */
export async function fetchAllStockInfo(
  token: string,
  { markets = ["0", "10"], delayMs = 120, clientRequestId }: FetchAllOptions = {}
): Promise<StockInfoItem[]> {
  const results: StockInfoItem[] = [];

  for (const market of markets) {
    let contYn: "N" | "Y" = "N";
    let nextKey = "";

    do {
      const { data, contYn: nextCont, nextKey: next } = await fetchStockInfoList(
        token,
        { market, contYn, nextKey, clientRequestId }
      );

      results.push(...data);
      contYn = nextCont;
      nextKey = next;

      // 연속조회가 계속될 때는 살짝 delay
      if (contYn === "Y" && nextKey) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    } while (contYn === "Y" && nextKey);
  }

  return results;
}

/**
 * 서버에서 5분 캐시되는 종목 유니버스
 * - /api/stocks/search 에서 사용
 */
let cachedStocks: { expiresAt: number; data: StockInfoItem[] } | null = null;
const CACHE_TTL = 1000 * 60 * 5; // 5분

export async function ensureStockUniverse(clientRequestId?: string): Promise<StockInfoItem[]> {
  const now = Date.now();

  // 캐시가 살아 있으면 그대로 반환
  if (cachedStocks && cachedStocks.expiresAt > now) {
    return cachedStocks.data;
  }

  // 서버용 토큰 확보 (환경변수/DB 기반으로 구현되어 있어야 함)
  const token = await ensureServerKiwoomAccessToken();

  const data = await fetchAllStockInfo(token, { clientRequestId });

  cachedStocks = {
    data,
    expiresAt: now + CACHE_TTL,
  };

  return data;
}
