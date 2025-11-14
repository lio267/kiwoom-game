"use client";

import { useEffect, useRef } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import type { ChartTimeframe } from "@/types/chart";

const timeframeLabel: Record<ChartTimeframe, string> = {
  MINUTE: "분봉",
  DAY: "일봉",
  WEEK: "주봉",
  MONTH: "월봉",
  YEAR: "년봉",
};

const timeframes: ChartTimeframe[] = ["MINUTE", "DAY", "WEEK", "MONTH", "YEAR"];

export function StockChartPanel() {
  const {
    selectedStock,
    chartData,
    chartTimeframe,
    setChartTimeframe,
    fetchChartData,
    isFetchingChart,
  } = useSelectedStockStore((state) => ({
    selectedStock: state.selectedStock,
    chartData: state.chartData,
    chartTimeframe: state.chartTimeframe,
    setChartTimeframe: state.setChartTimeframe,
    fetchChartData: state.fetchChartData,
    isFetchingChart: state.isFetchingChart,
  }));
  const selectedCode = selectedStock?.code;
  const lastFetchRef = useRef<{ code: string; timeframe: ChartTimeframe } | null>(
    null
  );

  useEffect(() => {
    if (!selectedCode) {
      return;
    }
    if (
      lastFetchRef.current &&
      lastFetchRef.current.code === selectedCode &&
      lastFetchRef.current.timeframe === chartTimeframe
    ) {
      return;
    }
    lastFetchRef.current = { code: selectedCode, timeframe: chartTimeframe };

    fetchChartData(selectedCode, chartTimeframe).catch((error) => {
      const message =
        error instanceof Error ? error.message : "차트 데이터를 불러오지 못했습니다.";
      toast.error(message);
    });
  }, [selectedCode, chartTimeframe, fetchChartData]);

  if (!selectedStock) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>차트</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-500">
            종목을 선택하면 차트가 표시됩니다.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>차트</CardTitle>
        <div className="flex flex-wrap gap-2">
          {timeframes.map((tf) => (
            <Button
              key={tf}
              type="button"
              variant={chartTimeframe === tf ? "default" : "outline"}
              onClick={() => setChartTimeframe(tf)}
            >
              {timeframeLabel[tf]}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="h-[360px]">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            {isFetchingChart ? "차트를 불러오는 중입니다..." : "차트 데이터가 없습니다."}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="chartColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-100 dark:stroke-zinc-800" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis
                tickFormatter={(value) =>
                  new Intl.NumberFormat("ko-KR", {
                    notation: "compact",
                  }).format(value as number)
                }
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid rgba(24,24,27,0.1)",
                }}
                formatter={(value: number) =>
                  new Intl.NumberFormat("ko-KR").format(value)
                }
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke="#4f46e5"
                fillOpacity={1}
                fill="url(#chartColor)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
