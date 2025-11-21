"use server";

import { NextResponse } from "next/server";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/kiwoom-rest";
import type { Candle } from "@/lib/type/candle";
import type { RealtimePollResponse, RealtimeTradePayload } from "@/types/realtime";

const HISTORY_POINTS = 60;
const TRADE_POINTS = 15;

const toTimestamp = (value: string) => {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? Date.now() : parsed;
};

const buildTradesFromCandles = (candles: Candle[]): RealtimeTradePayload[] => {
  if (!candles.length) {
    return [];
  }
  const recent = candles.slice(-TRADE_POINTS);
  const trades = recent.map((candle, index) => {
    const prev = index === 0 ? recent[0] : recent[index - 1];
    const delta = candle.close - prev.close;
    const side = delta >= 0 ? "BUY" : "SELL";
    const volumeDiff = Math.max(
      1,
      Math.abs(candle.volume - (prev.volume ?? 0))
    );
    return {
      price: candle.close,
      volume: volumeDiff,
      side,
      timestamp: toTimestamp(candle.date),
    };
  });
  return trades.reverse();
};

const buildHistory = (candles: Candle[]) =>
  candles.slice(-HISTORY_POINTS).map((candle) => ({
    price: candle.close,
    timestamp: toTimestamp(candle.date),
  }));

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json(
      { error: "code query parameter is required" },
      { status: 400 }
    );
  }

  try {
    const [snapshot, candles, universe] = await Promise.all([
      getStockSnapshot(code),
      fetchCandleSeries(code, "MINUTE", 120),
      ensureStockUniverse(),
    ]);

    const universeInfo = universe.find((item) => item.code === code);
    const priceHistory = buildHistory(candles);
    const trades = buildTradesFromCandles(candles);

    const payload: RealtimePollResponse = {
      code,
      name: snapshot.name || universeInfo?.name || code,
      market: universeInfo?.marketName ?? universeInfo?.marketCode ?? "UNKNOWN",
      currentPrice: snapshot.currentPrice,
      previousClose: snapshot.previousClose,
      change: snapshot.change,
      changeRate: snapshot.changeRate,
      volume: snapshot.volume,
      trades,
      priceHistory,
      timestamp: Date.now(),
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[/api/realtime/poll] failed", code, error);
    return NextResponse.json(
      { error: "Failed to fetch realtime data" },
      { status: 500 }
    );
  }
}
