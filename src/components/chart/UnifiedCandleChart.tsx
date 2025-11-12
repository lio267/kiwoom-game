"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
  Bar,
} from "recharts";
import { useCandleData } from "@/hooks/useCandleData";
import {
  buildIndexTicks,
  formatXAxisLabel,
  sortCandlesAscending,
} from "@/lib/kiwoom/chart";
import type { ChartTimeframe, MinuteScope } from "@/types/chart";

interface UnifiedCandleChartProps {
  stockCode: string;
  timeframe: ChartTimeframe;
  minuteScope?: MinuteScope;
  enabled?: boolean;
}

const MAX_TICKS: Record<ChartTimeframe, number> = {
  YEAR: 8,
  MONTH: 10,
  WEEK: 10,
  DAY: 10,
  MINUTE: 12,
};

export function UnifiedCandleChart({
  stockCode,
  timeframe,
  minuteScope = "1",
  enabled = true,
}: UnifiedCandleChartProps) {
  const { data, isLoading, isFetching, isError } = useCandleData({
    stockCode,
    timeframe,
    minuteScope,
    enabled,
  });

  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    const sorted = sortCandlesAscending(data);
    return sorted.map((candle, idx) => ({
      ...candle,
      idx,
    }));
  }, [data]);

  const maxTicks = MAX_TICKS[timeframe];
  const ticks = buildIndexTicks(chartData.length, maxTicks);

  const loading = isLoading || isFetching || !enabled;

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-muted-foreground">
        차트 데이터를 불러오는 중입니다...
      </div>
    );
  }

  if (isError || chartData.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-destructive">
        차트 데이터를 불러오는데 실패했습니다.
      </div>
    );
  }

  return (
    <div className="h-96 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="idx"
            type="number"
            domain={[0, Math.max(0, chartData.length - 1)]}
            ticks={ticks}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "rgba(148,163,184,0.5)" }}
            tickFormatter={(value) => {
              const candle = chartData[Math.round(value)];
              return candle ? formatXAxisLabel(timeframe, candle.date) : "";
            }}
          />
          <YAxis
            yAxisId="volume"
            hide
            domain={[0, (dataMax: number) => dataMax * 4]}
          />
          <YAxis
            yAxisId="price"
            orientation="right"
            tick={{ fontSize: 11 }}
            tickFormatter={(value: number) => value.toLocaleString("ko-KR")}
            width={64}
            axisLine={false}
            tickLine={false}
            domain={["dataMin", "dataMax"]}
          />
          <Tooltip
            formatter={(value, name) => {
              if (name === "close") {
                return [`${Number(value).toLocaleString("ko-KR")}원`, "종가"];
              }
              if (name === "volume") {
                return [`${Number(value).toLocaleString("ko-KR")}`, "거래량"];
              }
              return [value, name];
            }}
            labelFormatter={(value) => {
              const idx = Number(value);
              const candle = chartData[idx];
              return candle?.date ?? "";
            }}
          />
          {/* TODO: Replace Line with Candlestick series if lightweight-candles are introduced */}
          <Line
            yAxisId="price"
            type="monotone"
            dataKey="close"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Bar
            yAxisId="volume"
            dataKey="volume"
            barSize={10}
            fill="rgba(148,163,184,0.6)"
            radius={[3, 3, 0, 0]}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
