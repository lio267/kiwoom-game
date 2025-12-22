/**
 * 차트 유틸리티 함수 (클라이언트 사용 가능)
 *
 * 이 파일의 함수들은 Kiwoom API를 호출하지 않으므로
 * 클라이언트 컴포넌트에서 안전하게 import 할 수 있습니다.
 */

import type { Candle, ChartTimeframe, YearMarker } from "@/types";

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
