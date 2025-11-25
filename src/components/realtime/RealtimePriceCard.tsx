"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeStore } from "@/store/realtimeStore";
import { formatNumber } from "@/lib/utils";

const buildSparkline = (points: Array<{ price: number }>) => {
  if (points.length === 0) {
    return "";
  }
  if (points.length === 1) {
    return `0,50 100,50`;
  }
  const prices = points.map((point) => point.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  return points
    .map((point, index) => {
      const x =
        points.length === 1 ? 0 : (index / (points.length - 1)) * 100;
      const normalized = (point.price - min) / range;
      const y = 100 - normalized * 100;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
};

export function RealtimePriceCard() {
  const targetStock = useRealtimeStore((state) => state.targetStock);
  const lastPrice = useRealtimeStore((state) => state.lastPrice);
  const lastUpdatedAt = useRealtimeStore((state) => state.lastUpdatedAt);
  const priceHistory = useRealtimeStore((state) => state.priceHistory);
  const priceKey = lastUpdatedAt ?? "idle";

  const sparklinePoints = useMemo(
    () => buildSparkline(priceHistory),
    [priceHistory]
  );

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-2">
        <CardTitle>실시간 현재가</CardTitle>
        <p className="text-sm text-zinc-500">
          {targetStock
            ? `${targetStock.name} (${targetStock.code})`
            : "종목을 선택하고 웹소켓을 연결하세요."}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div>
          <p className="text-xs uppercase text-zinc-500">현재가</p>
          <p
            key={priceKey}
            className="text-4xl font-semibold text-zinc-900 transition dark:text-zinc-50"
            style={
              lastUpdatedAt
                ? { animation: "price-flash 0.6s ease-out" }
                : undefined
            }
          >
            {lastPrice !== null && lastPrice !== undefined
              ? formatNumber(Math.abs(lastPrice))
              : targetStock
                ? "대기 중"
                : "-"}
          </p>
          {lastUpdatedAt && (
            <p className="text-xs text-zinc-400">
              {new Date(lastUpdatedAt).toLocaleTimeString("ko-KR")} 기준
            </p>
          )}
        </div>

        <div className="h-32 overflow-hidden rounded-xl bg-gradient-to-b from-zinc-100 to-white p-4 dark:from-zinc-900 dark:to-zinc-950">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <polyline
              fill="none"
              stroke="url(#sparklineGradient)"
              strokeWidth="1.8"
              points={sparklinePoints}
            />
            <defs>
              <linearGradient
                id="sparklineGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#22c55e" stopOpacity="0.5" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}
