import { NextResponse } from "next/server";
import {
  CompareApiResponse,
  ComparePeriod,
  CompareHistoryPoint,
} from "@/types/compare";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/kiwoom-rest";
import type { Candle } from "@/lib/type/candle";
import type { ChartTimeframe } from "@/types/chart";

const VALID_PERIODS: ComparePeriod[] = ["1W", "1M", "3M", "6M"];

const PERIOD_CONFIG: Record<
  ComparePeriod,
  { timeframe: ChartTimeframe; limit: number }
> = {
  "1W": { timeframe: "DAY", limit: 7 },
  "1M": { timeframe: "DAY", limit: 30 },
  "3M": { timeframe: "DAY", limit: 90 },
  "6M": { timeframe: "DAY", limit: 180 },
};

const parseInteger = (value?: string | null) => {
  if (!value) {
    return 0;
  }
  const parsed = Number(value.replace(/[^\d]/g, ""));
  return Number.isNaN(parsed) ? 0 : parsed;
};

const buildHistory = (
  candles: Candle[],
  limit: number
): CompareHistoryPoint[] => {
  if (!candles.length) {
    return [];
  }
  const sliced = candles.slice(-limit);
  const base = sliced[0]?.close || 1;
  if (!base) {
    return [];
  }
  return sliced.map((candle) => ({
    date: candle.date,
    percent: Number((((candle.close - base) / base) * 100).toFixed(2)),
  }));
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const codesParam = searchParams.get("codes");
  const periodParam = searchParams.get("period")?.toUpperCase() ?? "1M";
  const period = (VALID_PERIODS.includes(periodParam as ComparePeriod)
    ? periodParam
    : "1M") as ComparePeriod;

  if (!codesParam) {
    return NextResponse.json(
      { error: "codes query parameter is required" },
      { status: 400 }
    );
  }

  const codes = Array.from(
    new Set(
      codesParam
        .split(",")
        .map((code) => code.trim())
        .filter(Boolean)
    )
  ).slice(0, 5);

  if (codes.length < 2) {
    return NextResponse.json(
      { error: "At least two codes are required" },
      { status: 400 }
    );
  }

  const universe = await ensureStockUniverse();
  const universeMap = new Map(universe.map((item) => [item.code, item]));
  const config = PERIOD_CONFIG[period];

  const results = await Promise.all(
    codes.map(async (code) => {
      try {
        const [snapshot, candles] = await Promise.all([
          getStockSnapshot(code),
          fetchCandleSeries(code, config.timeframe, config.limit),
        ]);
        if (!candles.length) {
          return null;
        }
        const info = universeMap.get(code);
        const listCount = parseInteger(info?.listCount);
        const marketCap = listCount
          ? listCount * snapshot.currentPrice
          : snapshot.currentPrice;

        return {
          code,
          name: snapshot.name || info?.name || code,
          market: info?.marketName ?? info?.marketCode ?? "UNKNOWN",
          metrics: {
            price: snapshot.currentPrice,
            changeRate: snapshot.changeRate,
            marketCap,
            per: 0,
            pbr: 0,
            roe: 0,
            volume: snapshot.volume,
          },
          history: buildHistory(candles, config.limit),
        };
      } catch (error) {
        console.error("[/api/compare] failed to fetch", code, error);
        return null;
      }
    })
  );

  const data = results.filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );

  const payload: CompareApiResponse = {
    period,
    data,
  };

  return NextResponse.json(payload);
}
