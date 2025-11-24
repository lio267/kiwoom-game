import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import { Candle, KiwoomDailyCandleRaw, mapCandle } from "@/lib/type/candle";
import { StockItem, Timeframe } from "@/lib/type/stock";

type ChartRow = KiwoomDailyCandleRaw & {
  trde_qty?: string;
  trde_prica?: string;
  pred_pre?: string;
  pred_pre_sig?: string;
  trde_tern_rt?: string;
};

type ChartResponse = {
  return_code?: number | string;
  return_msg?: string;
  stk_min_pole_chart_qry?: ChartRow[];
  stk_dt_pole_chart_qry?: ChartRow[];
  stk_stk_pole_chart_qry?: ChartRow[];
  stk_mth_pole_chart_qry?: ChartRow[];
  stk_yr_pole_chart_qry?: ChartRow[];
};

type StockListResponse = {
  return_code: number | string;
  return_msg: string;
  output?: Array<{
    stk_cd: string;
    stk_nm: string;
    mrkt_tp_cd: string;
  }>;
};

type SnapshotResponse = {
  stk_cd: string;
  stk_nm: string;
  cur_prc: string;
  base_pric: string;
  pred_pre: string;
  flu_rt: string;
  trde_qty: string;
};

type ChartResponseKey = keyof Pick<
  ChartResponse,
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

const CHART_UPD_TYPE = "1"; // 키움 차트 TR 공통 필드 (키움 스펙 p.198~205)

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

const normalizeCandleRows = (rows: ChartRow[]): KiwoomDailyCandleRaw[] =>
  rows.map((row) => ({
    cur_prc: row.cur_prc,
    open_pric: row.open_pric,
    high_pric: row.high_pric,
    low_pric: row.low_pric,
    acc_trde_qty: row.acc_trde_qty ?? row.trde_qty,
    dt: row.dt ?? row.cntr_tm ?? "",
  }));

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
  timeframe: Timeframe,
  limit = 120
): Promise<Candle[]> {
  const config = chartConfig[timeframe];
  const body = buildChartRequestBody(code, config);
  const data = await kiwoomFetch<ChartResponse>(config.tr, body);
  const rows = normalizeCandleRows(data[config.responseKey] ?? []);
  const candles = rows.map(mapCandle).sort((a, b) => toTimeValue(a.date) - toTimeValue(b.date));

  const startIndex = Math.max(candles.length - limit, 0);
  return candles.slice(startIndex);
}

export async function getStockList(): Promise<StockItem[]> {
  const data = await kiwoomFetch<StockListResponse>(TR.STOCK_LIST, {});

  const list = data.output ?? [];
  return list.map((item) => ({
    code: item.stk_cd,
    name: item.stk_nm,
    market: item.mrkt_tp_cd,
  }));
}

export interface StockSnapshot {
  code: string;
  name: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changeRate: number;
  volume: number;
}

const parseNumber = (value?: string) => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[+,]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export async function getStockSnapshot(code: string): Promise<StockSnapshot> {
  if (!code) {
    throw new Error("Stock code is required");
  }

  const payload = await kiwoomFetch<SnapshotResponse>(TR.STOCK_SNAPSHOT, {
    stk_cd: code,
  });

  if (!payload?.stk_cd) {
    throw new Error("No snapshot data");
  }

  // ka10001 주식기본정보요청 응답 필드 (키움 스펙 p.14~16)
  const toPositive = (value?: string) => Math.abs(parseNumber(value));

  const currentPrice = toPositive(payload.cur_prc);
  const previousClose = toPositive(payload.base_pric);
  const change = parseNumber(payload.pred_pre);
  const changeRate = Number(payload.flu_rt ?? 0);
  const volume = parseNumber(payload.trde_qty);

  return {
    code: payload.stk_cd,
    name: payload.stk_nm,
    currentPrice,
    previousClose,
    change,
    changeRate,
    volume,
  };
}

// Industry API types
export interface Industry {
  id: string;
  name: string;
}

type IndustryListResponse = {
  return_code?: number | string;
  return_msg?: string;
  output?: Array<{
    upj_cd: string;
    upj_nm: string;
  }>;
};

type IndustryStocksResponse = {
  return_code?: number | string;
  return_msg?: string;
  output?: Array<{
    stk_cd: string;
  }>;
};

/**
 * Fetch industry (sector) list from Kiwoom API
 * TR: MK010101 - 업종 리스트 조회
 */
export async function fetchIndustryList(): Promise<Industry[]> {
  try {
    const data = await kiwoomFetch<IndustryListResponse>(TR.INDUSTRY_LIST, {
      fid_cond_mrkt_div_code: "J", // J = 전체 시장
    });

    const list = data.output ?? [];
    return list.map((item) => ({
      id: item.upj_cd,
      name: item.upj_nm,
    }));
  } catch (error) {
    console.warn("Failed to fetch industry list from Kiwoom API:", error);
    throw error;
  }
}

/**
 * Fetch stocks for a specific industry from Kiwoom API
 * TR: MK010102 - 업종별 종목 조회
 */
export async function fetchIndustryStocks(industryCode: string): Promise<string[]> {
  try {
    const data = await kiwoomFetch<IndustryStocksResponse>(TR.INDUSTRY_STOCKS, {
      fid_cond_mrkt_div_code: "J",
      fid_input_upj_code: industryCode,
    });

    const list = data.output ?? [];
    return list.map((item) => item.stk_cd);
  } catch (error) {
    console.warn(`Failed to fetch stocks for industry ${industryCode}:`, error);
    throw error;
  }
}
