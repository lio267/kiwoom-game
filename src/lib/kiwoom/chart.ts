import { requestKiwoom } from "@/lib/util/kiwoom-fetcher";
import { Candle } from "@/lib/type/candle";

const DAILY_CHART_API_ID = "ka10081";
const WEEKLY_CHART_API_ID = "ka10082";
const MONTHLY_CHART_API_ID = "ka10083";
const YEARLY_CHART_API_ID = "ka10094";
const MINUTE_CHART_API_ID = "ka10080";
const CHART_PATH = "/api/dostk/chart";

export interface KiwoomDailyCandleRaw {
  cur_prc: string;
  trde_qty: string;
  trde_prica: string;
  dt: string;
  open_pric: string;
  high_pric: string;
  low_pric: string;
  pred_pre: string;
  pred_pre_sig: string;
  trde_tern_rt: string;
}

export interface KiwoomMinuteCandleRaw {
  cur_prc: string;
  trde_qty: string;
  cntr_tm: string;
  open_pric: string;
  high_pric: string;
  low_pric: string;
  pred_pre: string;
  pred_pre_sig: string;
}

export type KiwoomMonthlyCandleRaw = KiwoomDailyCandleRaw;
export type KiwoomYearlyCandleRaw = KiwoomDailyCandleRaw;

interface DailyChartResponse {
  return_code?: number | string;
  return_msg?: string;
  stk_cd?: string;
  stk_dt_pole_chart_qry?: KiwoomDailyCandleRaw[];
  chart_data?: KiwoomDailyCandleRaw[];
  data?: KiwoomDailyCandleRaw[];
  output?: {
    chart_data?: KiwoomDailyCandleRaw[];
    result?: KiwoomDailyCandleRaw[];
  };
  output1?: {
    chart_data?: KiwoomDailyCandleRaw[];
    result?: KiwoomDailyCandleRaw[];
  };
}

const toNumber = (value?: string) => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[+,]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const formatDate = (yyyymmdd: string) => {
  if (!yyyymmdd || yyyymmdd.length !== 8) {
    return yyyymmdd;
  }
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(
    6,
    8
  )}`;
};

const mapDailyRawToCandle = (raw: KiwoomDailyCandleRaw): Candle => ({
  date: formatDate(raw.dt),
  open: toNumber(raw.open_pric),
  high: toNumber(raw.high_pric),
  low: toNumber(raw.low_pric),
  close: toNumber(raw.cur_prc),
  volume: toNumber(raw.trde_qty),
});

const mapMonthlyRawToCandle = (raw: KiwoomMonthlyCandleRaw): Candle => ({
  date: formatDate(raw.dt),
  open: toNumber(raw.open_pric),
  high: toNumber(raw.high_pric),
  low: toNumber(raw.low_pric),
  close: toNumber(raw.cur_prc),
  volume: toNumber(raw.trde_qty),
});

const mapYearlyRawToCandle = (raw: KiwoomYearlyCandleRaw): Candle => ({
  date: formatDate(raw.dt),
  open: toNumber(raw.open_pric),
  high: toNumber(raw.high_pric),
  low: toNumber(raw.low_pric),
  close: toNumber(raw.cur_prc),
  volume: toNumber(raw.trde_qty),
});

const formatMinuteDate = (cntrTm: string) => {
  if (!cntrTm || cntrTm.length < 12) {
    return cntrTm;
  }
  const year = cntrTm.slice(0, 4);
  const month = cntrTm.slice(4, 6);
  const day = cntrTm.slice(6, 8);
  const hour = cntrTm.slice(8, 10);
  const minute = cntrTm.slice(10, 12);
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

const mapMinuteRawToCandle = (raw: KiwoomMinuteCandleRaw): Candle => ({
  date: formatMinuteDate(raw.cntr_tm),
  open: toNumber(raw.open_pric),
  high: toNumber(raw.high_pric),
  low: toNumber(raw.low_pric),
  close: toNumber(raw.cur_prc),
  volume: toNumber(raw.trde_qty),
});

const getBaseDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
};

const buildRequestBody = (
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
) => ({
  stk_cd: stockCode,
  base_dt: baseDate ?? getBaseDate(),
  upd_stkpc_tp: adjustType,
});

const pickRows = (payload: DailyChartResponse) =>
  payload.stk_dt_pole_chart_qry ??
  payload.output1?.chart_data ??
  payload.output?.chart_data ??
  payload.output1?.result ??
  payload.output?.result ??
  payload.chart_data ??
  payload.data ??
  [];

export async function fetchDailyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  if (!stockCode) {
    return [];
  }

  const body = buildRequestBody(stockCode, baseDate, adjustType);

  const data = await requestKiwoom<DailyChartResponse>(
    DAILY_CHART_API_ID,
    CHART_PATH,
    body
  );

  const rows = pickRows(data);
  if (!rows.length) {
    return [];
  }

  // API는 최신 → 과거 순서를 반환하므로 차트 접근성 위해 reverse
  return rows.map(mapDailyRawToCandle).reverse();
}

export async function fetchWeeklyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  if (!stockCode) {
    return [];
  }

  const body = buildRequestBody(stockCode, baseDate, adjustType);

  const data = await requestKiwoom<{
    stk_cd: string;
    stk_stk_pole_chart_qry?: KiwoomDailyCandleRaw[];
    return_code?: number | string;
    return_msg?: string;
  }>(WEEKLY_CHART_API_ID, CHART_PATH, body);

  const rows = data.stk_stk_pole_chart_qry ?? [];
  if (!rows.length) {
    return [];
  }

  return rows.map(mapDailyRawToCandle).reverse();
}

export async function fetchMonthlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  if (!stockCode) {
    return [];
  }

  const body = buildRequestBody(stockCode, baseDate, adjustType);

  const data = await requestKiwoom<{
    stk_cd: string;
    stk_mth_pole_chart_qry?: KiwoomMonthlyCandleRaw[];
    return_code?: number | string;
    return_msg?: string;
  }>(MONTHLY_CHART_API_ID, CHART_PATH, body);

  const rows = data.stk_mth_pole_chart_qry ?? [];
  if (!rows.length) {
    return [];
  }

  return rows.map(mapMonthlyRawToCandle).reverse();
}

export async function fetchYearlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  if (!stockCode) {
    return [];
  }

  const body = buildRequestBody(stockCode, baseDate, adjustType);

  const data = await requestKiwoom<{
    stk_cd: string;
    stk_yr_pole_chart_qry?: KiwoomYearlyCandleRaw[];
    return_code?: number | string;
    return_msg?: string;
  }>(YEARLY_CHART_API_ID, CHART_PATH, body);

  const rows = data.stk_yr_pole_chart_qry ?? [];
  if (!rows.length) {
    return [];
  }

  return rows.map(mapYearlyRawToCandle).reverse();
}

export async function fetchMinuteCandles(
  stockCode: string,
  ticScope: "1" | "3" | "5" | "10" | "15" | "30" | "45" | "60" = "1",
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  if (!stockCode) {
    return [];
  }

  const body = {
    stk_cd: stockCode,
    tic_scope: ticScope,
    upd_stkpc_tp: adjustType,
  };

  const data = await requestKiwoom<{
    stk_cd: string;
    stk_min_pole_chart_qry?: KiwoomMinuteCandleRaw[];
    return_code?: number | string;
    return_msg?: string;
  }>(MINUTE_CHART_API_ID, CHART_PATH, body);

  const rows = data.stk_min_pole_chart_qry ?? [];
  if (!rows.length) {
    return [];
  }

  return rows.map(mapMinuteRawToCandle).reverse();
}

export type { Candle };
