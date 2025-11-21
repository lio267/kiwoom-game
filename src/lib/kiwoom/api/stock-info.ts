// src/lib/kiwoom/api/stock-info.ts

import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom";
import { ensureServerKiwoomAccessToken } from "@/lib/kiwoom/token";

/**
 * 키움 종목정보 리스트 REST 엔드포인트
 * TR: ka10099
 */
const STOCK_INFO_URL = `${KIWOOM_API_BASE_URL}/api/dostk/stkinfo`;
const STOCK_LIST_MAX_RETRY = 3;
const STOCK_LIST_TOKEN_RETRY = 2;
const RATE_LIMIT_BACKOFF_BASE_MS = 1000;
const RATE_LIMIT_BACKOFF_MAX_MS = 15000;
const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * 시장 코드
 * 0: 코스피, 10: 코스닥, 3: ELW, 8: ETF, 30: K-OTC ...
 */
export type MarketType = "0" | "10" | "3" | "8" | "30";

export interface StockInfoItem {
  code: string;
  name: string;
  marketName: string;
  marketCode?: string;
  lastPrice?: string;
  regDay?: string;
  listCount?: string;
  auditInfo?: string;
  state?: string;
  nxtEnable?: string;
  orderWarning?: string;
}

type StockInfoListRow = {
  code?: string;
  name?: string;
  marketName?: string;
  marketCode?: string;
  lastPrice?: string;
  regDay?: string;
  listCount?: string;
  auditInfo?: string;
  state?: string;
  orderWarning?: string;
  nxtEnable?: string;
};

export interface StockInfoResponse {
  return_msg: string;
  return_code: number | string;
  list?: StockInfoListRow[];
}

type FetchListOptions = {
  market?: MarketType;
  contYn?: "N" | "Y";
  nextKey?: string;
};

type FetchListResult = {
  data: StockInfoItem[];
  contYn: "N" | "Y";
  nextKey: string;
};

/**
 * API 응답 리스트를 우리 타입으로 매핑
 */
const mapRows = (rows?: StockInfoListRow[]): StockInfoItem[] =>
  (rows ?? []).map((row) => ({
    code: row.code ?? "",
    name: row.name ?? "",
    marketName: row.marketName ?? "",
    marketCode: row.marketCode ?? "",
    lastPrice: row.lastPrice ?? "",
    regDay: row.regDay ?? "",
    listCount: row.listCount ?? "",
    auditInfo: row.auditInfo ?? "",
    state: row.state ?? "",
    orderWarning: row.orderWarning ?? "",
    nxtEnable: row.nxtEnable ?? "",
  }));

/**
 * 단일 호출 (연속조회 1회)
 */
export async function fetchStockInfoList(
  initialToken: string,
  { market = "0", contYn = "N", nextKey = "" }: FetchListOptions = {}
): Promise<FetchListResult> {
  if (!initialToken) {
    throw new Error("[Kiwoom] Access token is missing");
  }

  let token = initialToken;

  tokenLoop: for (let tokenAttempt = 0; tokenAttempt < STOCK_LIST_TOKEN_RETRY; tokenAttempt++) {
    if (tokenAttempt > 0) {
      token = await ensureServerKiwoomAccessToken(true);
    }

    let attempt = 0;

    while (attempt < STOCK_LIST_MAX_RETRY) {
      const response = await fetch(STOCK_INFO_URL, {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json;charset=UTF-8",
          authorization: `Bearer ${token}`,
          "cont-yn": contYn,
          "next-key": nextKey,
          "api-id": "ka10099",
        },
        body: JSON.stringify({ mrkt_tp: market }),
      });

      if (response.status === 429 && attempt < STOCK_LIST_MAX_RETRY - 1) {
        const delay = Math.min(
          RATE_LIMIT_BACKOFF_MAX_MS,
          RATE_LIMIT_BACKOFF_BASE_MS * Math.pow(3, attempt)
        );
        const message = await response.text().catch(() => "");
        console.warn(
          `[Kiwoom] Stock list 429 rate limit. retrying in ${
            delay / 1000
          }s (attempt ${attempt + 1})${message ? ` - ${message}` : ""}`
        );
        await sleep(delay);
        attempt += 1;
        continue;
      }

      if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(
          `[Kiwoom] Stock list request failed (${response.status}): ${message}`
        );
      }

      const payload = (await response.json()) as StockInfoResponse;
      const returnCode = Number(payload.return_code ?? 0);

      if (returnCode === 8005 && tokenAttempt < STOCK_LIST_TOKEN_RETRY - 1) {
        console.warn("[Kiwoom] Stock list token invalid (8005). refreshing token.");
        continue tokenLoop;
      }

      if (returnCode !== 0) {
        throw new Error(
          `[Kiwoom] API error (${payload.return_code ?? "unknown"}): ${
            payload.return_msg || "Unknown Kiwoom error"
          }`
        );
      }

      const contHeader = (response.headers.get("cont-yn") ?? "N").toUpperCase();
      const nextHeader = response.headers.get("next-key") ?? "";

      return {
        data: mapRows(payload.list),
        contYn: contHeader === "Y" ? "Y" : "N",
        nextKey: nextHeader,
      };
    }
  }

  throw new Error("[Kiwoom] Stock list request retry limit exceeded.");
}

type FetchAllOptions = {
  markets?: MarketType[];
  delayMs?: number;
};

/**
 * 여러 시장(코스피/코스닥 등)에 대해 연속조회 돌면서 전체 종목 리스트 가져오기
 */
export async function fetchAllStockInfo(
  token: string,
  { markets = ["0", "10"], delayMs = 120 }: FetchAllOptions = {}
): Promise<StockInfoItem[]> {
  const results: StockInfoItem[] = [];

  for (const market of markets) {
    let contYn: "N" | "Y" = "N";
    let nextKey = "";

    do {
      const { data, contYn: nextCont, nextKey: next } = await fetchStockInfoList(
        token,
        { market, contYn, nextKey }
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

export async function ensureStockUniverse(): Promise<StockInfoItem[]> {
  const now = Date.now();

  // 캐시가 살아 있으면 그대로 반환
  if (cachedStocks && cachedStocks.expiresAt > now) {
    return cachedStocks.data;
  }

  // 서버용 토큰 확보 (환경변수/DB 기반으로 구현되어 있어야 함)
  const token = await ensureServerKiwoomAccessToken();

  const data = await fetchAllStockInfo(token);

  cachedStocks = {
    data,
    expiresAt: now + CACHE_TTL,
  };

  return data;
}
