import { requestKiwoom } from "@/lib/util/kiwoom-fetcher";
import type { ChartTimeframe, MinuteScope } from "@/types/chart";
import { Candle } from "@/lib/type/candle";

const API_IDS = {
  MINUTE: "ka10080",
  DAY: "ka10081",
  WEEK: "ka10082",
  MONTH: "ka10083",
  YEAR: "ka10094",
} as const;

const CHART_PATH = "/api/dostk/chart";

export interface KiwoomDailyCandleRaw {
  cur_prc: string;
  trde_qty: string;
  trde_prica: string;
  dt: string;
  open_pric: string;
  high_pric: string;
  low_pric: string;
  pred_pre?: string;
  pred_pre_sig?: string;
  trde_tern_rt?: string;
}

export interface KiwoomMinuteCandleRaw {
  cur_prc: string;
  trde_qty: string;
  cntr_tm: string;
  open_pric: string;
  high_pric: string;
  low_pric: string;
  pred_pre?: string;
  pred_pre_sig?: string;
}

export type KiwoomWeeklyCandleRaw = KiwoomDailyCandleRaw;
export type KiwoomMonthlyCandleRaw = KiwoomDailyCandleRaw;
export type KiwoomYearlyCandleRaw = KiwoomDailyCandleRaw;

export const parseNumber = (value?: string): number => {
  if (!value) return 0;
  const numeric = Number(value.replace(/[^\d.-]/g, ""));
  return Number.isNaN(numeric) ? 0 : numeric;
};

const formatDate = (yyyymmdd: string) => {
  if (!yyyymmdd || yyyymmdd.length !== 8) {
    return yyyymmdd;
  }
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
};

const formatMinuteDate = (cntrTm: string) => {
  if (!cntrTm || cntrTm.length < 12) {
    return cntrTm;
  }
  return `${cntrTm.slice(0, 4)}-${cntrTm.slice(4, 6)}-${cntrTm.slice(6, 8)} ${cntrTm.slice(
    8,
    10
  )}:${cntrTm.slice(10, 12)}`;
};

const mapRawToCandle = (raw: KiwoomDailyCandleRaw): Candle => ({
  date: formatDate(raw.dt),
  open: parseNumber(raw.open_pric),
  high: parseNumber(raw.high_pric),
  low: parseNumber(raw.low_pric),
  close: parseNumber(raw.cur_prc),
  volume: parseNumber(raw.trde_qty),
});

const mapMinuteRawToCandle = (raw: KiwoomMinuteCandleRaw): Candle => ({
  date: formatMinuteDate(raw.cntr_tm),
  open: parseNumber(raw.open_pric),
  high: parseNumber(raw.high_pric),
  low: parseNumber(raw.low_pric),
  close: parseNumber(raw.cur_prc),
  volume: parseNumber(raw.trde_qty),
});

const todayString = () => {
  const now = new Date();
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
};

const buildBody = (
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
) => ({
  stk_cd: stockCode,
  base_dt: baseDate ?? todayString(),
  upd_stkpc_tp: adjustType,
});

const ensureStockCode = (stockCode?: string) => {
  if (!stockCode) {
    throw new Error("stockCode is required");
  }
};

export async function fetchMinuteCandles(
  stockCode: string,
  ticScope: MinuteScope = "1",
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  const body = { stk_cd: stockCode, tic_scope: ticScope, upd_stkpc_tp: adjustType };
  const data = await requestKiwoom<{
    stk_min_pole_chart_qry?: KiwoomMinuteCandleRaw[];
  }>(API_IDS.MINUTE, CHART_PATH, body);
  return (data.stk_min_pole_chart_qry ?? []).map(mapMinuteRawToCandle).reverse();
}

export async function fetchDailyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  const data = await requestKiwoom<{
    stk_dt_pole_chart_qry?: KiwoomDailyCandleRaw[];
  }>(API_IDS.DAY, CHART_PATH, buildBody(stockCode, baseDate, adjustType));
  return (data.stk_dt_pole_chart_qry ?? []).map(mapRawToCandle).reverse();
}

export async function fetchWeeklyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  const data = await requestKiwoom<{
    stk_stk_pole_chart_qry?: KiwoomWeeklyCandleRaw[];
  }>(API_IDS.WEEK, CHART_PATH, buildBody(stockCode, baseDate, adjustType));
  return (data.stk_stk_pole_chart_qry ?? []).map(mapRawToCandle).reverse();
}

export async function fetchMonthlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  const data = await requestKiwoom<{
    stk_mth_pole_chart_qry?: KiwoomMonthlyCandleRaw[];
  }>(API_IDS.MONTH, CHART_PATH, buildBody(stockCode, baseDate, adjustType));
  return (data.stk_mth_pole_chart_qry ?? []).map(mapRawToCandle).reverse();
}

export async function fetchYearlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  const data = await requestKiwoom<{
    stk_yr_pole_chart_qry?: KiwoomYearlyCandleRaw[];
  }>(API_IDS.YEAR, CHART_PATH, buildBody(stockCode, baseDate, adjustType));
  return (data.stk_yr_pole_chart_qry ?? []).map(mapRawToCandle).reverse();
}

export function sortCandlesAscending(candles: Candle[]): Candle[] {
  return [...candles].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

export function formatXAxisLabel(timeframe: ChartTimeframe, date: string): string {
  const [ymd = "", hms] = date.split(" ");
  const [y = "", m = "", d = ""] = ymd.split("-");

  switch (timeframe) {
    case "YEAR":
      return y;
    case "MONTH":
      return `${y.slice(2)}-${m}`;
    case "WEEK":
    case "DAY":
      return `${m}-${d}`;
    case "MINUTE": {
      if (!hms) {
        return `${m}-${d}`;
      }
      const [hh = "", mm = ""] = hms.split(":");
      return `${hh}:${mm}`;
    }
    default:
      return date;
  }
}

export function buildIndexTicks(length: number, maxTicks: number): number[] {
  if (length <= 0 || maxTicks <= 0) {
    return [];
  }

  const step = Math.max(1, Math.floor(length / maxTicks));
  const ticks: number[] = [];

  for (let i = 0; i < length; i += step) {
    ticks.push(i);
  }

  if (ticks[ticks.length - 1] !== length - 1) {
    ticks.push(length - 1);
  }

  return ticks;
}
