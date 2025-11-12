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

const parsePrice = (value?: string): number => {
  return Math.abs(parseNumber(value));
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
  open: parsePrice(raw.open_pric),
  high: parsePrice(raw.high_pric),
  low: parsePrice(raw.low_pric),
  close: parsePrice(raw.cur_prc),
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
  if (process.env.NODE_ENV !== "production") {
    console.debug(
      "[MINUTE RAW]",
      data.stk_min_pole_chart_qry?.slice(-5)
    );
  }
  return (data.stk_min_pole_chart_qry ?? [])
    .map(mapMinuteRawToCandle)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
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

export function getVisibleCandles(
  candles: Candle[],
  timeframe: ChartTimeframe
): Candle[] {
  if (candles.length === 0) {
    return [];
  }

  const sorted = sortCandlesAscending(candles);
  const last = sorted[sorted.length - 1];
  const lastTime = new Date(last.date).getTime();
  const DAY_MS = 24 * 60 * 60 * 1000;

  switch (timeframe) {
    case "MONTH": {
      const N = 36;
      return sorted.slice(-N);
    }
    case "WEEK": {
      const N = 24;
      return sorted.slice(-N);
    }
    case "DAY": {
      const N = 18;
      return sorted.slice(-N);
    }
    case "MINUTE": {
      const twoDays = 2 * DAY_MS;
      const filtered = sorted.filter((candle) => {
        const time = new Date(candle.date).getTime();
        return lastTime - time <= twoDays;
      });
      const MAX = 400;
      return filtered.length > MAX ? filtered.slice(-MAX) : filtered;
    }
    case "YEAR":
    default:
      return sorted;
  }
}

export function formatXAxisLabel(timeframe: ChartTimeframe, date: string): string {
  const [ymd = "", hms] = date.split(" ");
  const [y = "", m = "", d = ""] = ymd.split("-");

  switch (timeframe) {
    case "YEAR":
      return y;
    case "MONTH":
      return String(Number(m));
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

export const maxTicksByTimeframe: Record<ChartTimeframe, number> = {
  YEAR: 8,
  MONTH: 10,
  WEEK: 8,
  DAY: 7,
  MINUTE: 10,
};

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

export interface YearMarker {
  idx: number;
  year: string;
}

export function buildYearMarkers(candles: Candle[]): YearMarker[] {
  const markers: YearMarker[] = [];
  let prevYear: string | null = null;

  candles.forEach((candle, idx) => {
    const year = candle.date.slice(0, 4);
    if (year !== prevYear) {
      markers.push({ idx, year });
      prevYear = year;
    }
  });

  return markers;
}
