"use client";

import { useMemo } from "react";
import { useRealtimeQuote } from "@/hooks/kiwoom/useRealtimeQuote";
import { useStockStore } from "@/store/useStockStore";

interface StockHeaderProps {
  code: string;
  name: string;
  basePrice?: number;
  previousClose?: number;
  volume?: number;
}

export function StockHeader({
  code,
  name,
  basePrice,
  previousClose,
  volume,
}: StockHeaderProps) {
  const { price: livePrice, time } = useRealtimeQuote(code);
  const connectionStatus = useStockStore((state) => state.connectionStatus);
  const displayPrice = livePrice ?? basePrice ?? 0;

  const { change, changeRate } = useMemo(() => {
    if (!previousClose) {
      return { change: 0, changeRate: 0 };
    }
    const diff = displayPrice - previousClose;
    const rate = (diff / previousClose) * 100;
    return { change: diff, changeRate: rate };
  }, [displayPrice, previousClose]);

  const textColor =
    change > 0 ? "text-red-500" : change < 0 ? "text-blue-500" : "text-zinc-900";
  const formattedDisplayPrice = Math.abs(displayPrice).toLocaleString("ko-KR");

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-zinc-500">{code}</p>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {name}
          </h1>
        </div>
        <div className="text-right">
          <p className={`text-3xl font-bold ${textColor}`}>
            {formattedDisplayPrice}
          </p>
          <p className="text-sm text-zinc-500">
            {change >= 0 ? "+" : ""}
            {change.toLocaleString("ko-KR")} (
            {changeRate >= 0 ? "+" : ""}
            {changeRate.toFixed(2)}%)
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 text-sm text-zinc-600 dark:text-zinc-300 sm:grid-cols-3">
        <div>
          <p className="text-xs text-zinc-400">거래량</p>
          <p className="font-medium">
            {(volume ?? 0).toLocaleString("ko-KR")}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">실시간 체결</p>
          <p className="font-medium">{time ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">연결 상태</p>
          <p className="font-medium capitalize">{connectionStatus}</p>
        </div>
      </div>
    </section>
  );
}
