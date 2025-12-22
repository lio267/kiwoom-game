// 서버 전용 모듈 - 클라이언트에서 import 시 빌드 에러 발생
import "server-only";

import type {
  Candle,
  ChartTimeframe,
  Industry,
  KiwoomChartResponseDTO,
  KiwoomIndustryListResponseDTO,
  KiwoomIndustryStocksResponseDTO,
  KiwoomSnapshotDTO,
  KiwoomStockListResponseDTO,
  StockItem,
  StockSnapshot,
  Timeframe,
} from "@/types";
import { kiwoomFetch, kiwoomFetchWithRateLimit } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import { dedupeRequestWithCache } from "@/lib/cache/inflight";
import {
  mapCandle,
  normalizeCandleRows,
} from "@/lib/mapper/candle.mapper";
import {
  mapIndustryList,
  mapIndustryStocks,
  mapSnapshot,
  mapStockListEntry,
} from "@/lib/mapper/stock.mapper";

type ChartResponseKey = keyof Pick<
  KiwoomChartResponseDTO,
  | "stk_min_pole_chart_qry"
  | "stk_dt_pole_chart_qry"
  | "stk_stk_pole_chart_qry"
  | "stk_mth_pole_chart_qry"
  | "stk_yr_pole_chart_qry"
>;

type ChartConfigEntry = {
  tr: (typeof TR)[keyof typeof TR];
  responseKey: ChartResponseKey;
  requiresBaseDate: boolean;
  minuteScope?: string;
};

const CHART_UPD_TYPE = "1";

const chartConfig: Record<Timeframe, ChartConfigEntry> = {
  MINUTE: {
    tr: TR.CHART_MINUTE,
    responseKey: "stk_min_pole_chart_qry",
    requiresBaseDate: false,
    minuteScope: "1",
  },
  DAY: {
    tr: TR.CHART_DAY,
    responseKey: "stk_dt_pole_chart_qry",
    requiresBaseDate: true,
  },
  WEEK: {
    tr: TR.CHART_WEEK,
    responseKey: "stk_stk_pole_chart_qry",
    requiresBaseDate: true,
  },
  MONTH: {
    tr: TR.CHART_MONTH,
    responseKey: "stk_mth_pole_chart_qry",
    requiresBaseDate: true,
  },
  YEAR: {
    tr: TR.CHART_YEAR,
    responseKey: "stk_yr_pole_chart_qry",
    requiresBaseDate: true,
  },
};

const formatDate = (date: Date) =>
  date.toISOString().slice(0, 10).replace(/-/g, "");

const buildChartRequestBody = (
  code: string,
  entry: ChartConfigEntry
): Record<string, string> => {
  const body: Record<string, string> = {
    stk_cd: code,
    upd_stkpc_tp: CHART_UPD_TYPE,
  };

  if (entry.requiresBaseDate) {
    body.base_dt = formatDate(new Date());
  }

  if (entry.minuteScope) {
    body.tic_scope = entry.minuteScope;
  }

  return body;
};

const toTimeValue = (value: string) => {
  if (!value) {
    return 0;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`).getTime();
  }

  if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}$/.test(value)) {
    return new Date(value.replace(" ", "T")).getTime();
  }

  if (/^\d{14}$/.test(value)) {
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6)) - 1;
    const day = Number(value.slice(6, 8));
    const hour = Number(value.slice(8, 10));
    const minute = Number(value.slice(10, 12));
    return new Date(year, month, day, hour, minute).getTime();
  }

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

export async function fetchCandleSeries(
  code: string,
  timeframe: ChartTimeframe,
  limit = 120
): Promise<Candle[]> {
  const config = chartConfig[timeframe];
  const body = buildChartRequestBody(code, config);
  // 차트 TR은 rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<KiwoomChartResponseDTO>(
    config.tr,
    body,
    "chart"
  );
  const rows = normalizeCandleRows(data[config.responseKey] ?? []);
  const candles = rows
    .map(mapCandle)
    .sort((a, b) => toTimeValue(a.date) - toTimeValue(b.date));

  const startIndex = Math.max(candles.length - limit, 0);
  return candles.slice(startIndex);
}

export async function getStockList(): Promise<StockItem[]> {
  const data = await kiwoomFetch<KiwoomStockListResponseDTO>(
    TR.STOCK_LIST,
    {}
  );
  const list = data.output ?? [];
  return list.map(mapStockListEntry);
}

export async function getStockSnapshot(code: string): Promise<StockSnapshot> {
  if (!code) {
    throw new Error("Stock code is required");
  }

  // 같은 종목 동시 요청 시 키움 API 1번만 호출 (3초 캐시)
  const payload = await dedupeRequestWithCache(
    `snapshot:${code}`,
    () =>
      kiwoomFetch<KiwoomSnapshotDTO>(
        TR.STOCK_SNAPSHOT,
        { stk_cd: code },
        { retryOnRateLimit: false }
      ),
    3000 // 3초 TTL
  );

  if (!payload?.stk_cd) {
    throw new Error("No snapshot data");
  }

  return mapSnapshot(payload);
}

export async function fetchIndustryList(): Promise<Industry[]> {
  // 업종(테마) TR은 rate limit 적용 (1초 간격)
  const data = await kiwoomFetchWithRateLimit<KiwoomIndustryListResponseDTO>(
    TR.INDUSTRY_LIST,
    {
      fid_cond_mrkt_div_code: "J",
    },
    "theme"
  );
  return mapIndustryList(data.output);
}

export async function fetchIndustryStocks(
  industryCode: string
): Promise<string[]> {
  // 업종(테마) TR은 rate limit 적용 (1초 간격)
  const data = await kiwoomFetchWithRateLimit<KiwoomIndustryStocksResponseDTO>(
    TR.INDUSTRY_STOCKS,
    {
      fid_cond_mrkt_div_code: "J",
      fid_input_upj_code: industryCode,
    },
    "theme"
  );
  return mapIndustryStocks(data.output);
}

/**
 * 안전한 Industry 목록 조회 (에러 시 빈 배열 반환)
 */
export async function fetchIndustryListSafe(): Promise<Industry[]> {
  try {
    return await fetchIndustryList();
  } catch (error) {
    console.warn("[quote] fetchIndustryList failed, returning empty:", error);
    return [];
  }
}

/**
 * 안전한 Industry 종목 조회 (에러 시 빈 배열 반환)
 */
export async function fetchIndustryStocksSafe(
  industryCode: string
): Promise<string[]> {
  try {
    return await fetchIndustryStocks(industryCode);
  } catch (error) {
    console.warn(`[quote] fetchIndustryStocks(${industryCode}) failed, returning empty:`, error);
    return [];
  }
}
