// 서버 전용 모듈 - 클라이언트에서 import 시 빌드 에러 발생
import "server-only";

import { kiwoomFetchWithRateLimit } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import type {
  Candle,
  ChartTimeframe,
  KiwoomDailyCandleDTO,
  KiwoomMinuteCandleDTO,
  MinuteScope,
  YearMarker,
} from "@/types";
import { mapCandle } from "@/lib/mapper/candle.mapper";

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
  // Rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<{
    stk_min_pole_chart_qry?: KiwoomMinuteCandleDTO[];
  }>(TR.CHART_MINUTE, body, "chart");
  if (process.env.NODE_ENV !== "production") {
    console.debug(
      "[MINUTE RAW]",
      data.stk_min_pole_chart_qry?.slice(-5)
    );
  }
  return (data.stk_min_pole_chart_qry ?? [])
    .map(mapCandle)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export async function fetchDailyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  // Rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<{
    stk_dt_pole_chart_qry?: KiwoomDailyCandleDTO[];
  }>(TR.CHART_DAY, buildBody(stockCode, baseDate, adjustType), "chart");
  return (data.stk_dt_pole_chart_qry ?? []).map(mapCandle).reverse();
}

export async function fetchWeeklyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  // Rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<{
    stk_stk_pole_chart_qry?: KiwoomDailyCandleDTO[];
  }>(TR.CHART_WEEK, buildBody(stockCode, baseDate, adjustType), "chart");
  return (data.stk_stk_pole_chart_qry ?? []).map(mapCandle).reverse();
}

export async function fetchMonthlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  // Rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<{
    stk_mth_pole_chart_qry?: KiwoomDailyCandleDTO[];
  }>(TR.CHART_MONTH, buildBody(stockCode, baseDate, adjustType), "chart");
  return (data.stk_mth_pole_chart_qry ?? []).map(mapCandle).reverse();
}

export async function fetchYearlyCandles(
  stockCode: string,
  baseDate?: string,
  adjustType: "0" | "1" = "1"
): Promise<Candle[]> {
  ensureStockCode(stockCode);
  // Rate limit 적용 (500ms 간격)
  const data = await kiwoomFetchWithRateLimit<{
    stk_yr_pole_chart_qry?: KiwoomDailyCandleDTO[];
  }>(TR.CHART_YEAR, buildBody(stockCode, baseDate, adjustType), "chart");
  return (data.stk_yr_pole_chart_qry ?? []).map(mapCandle).reverse();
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
