"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  Line,
} from "recharts";
import {
  MinuteScope,
  useMinuteCandleQuery,
} from "@/hooks/useMinuteCandleQuery";

interface MinuteCandleChartProps {
  stockCode: string;
  ticScope?: MinuteScope;
  enabled?: boolean;
}

const formatTick = (value: string) => value?.slice(5) ?? value;
const formatNumber = (value: unknown) => {
  const numeric =
    typeof value === "number"
      ? value
      : Number(typeof value === "string" ? value : 0);
  if (Number.isNaN(numeric)) {
    return value as string;
  }
  return numeric.toLocaleString();
};

export function MinuteCandleChart({
  stockCode,
  ticScope = "1",
  enabled = true,
}: MinuteCandleChartProps) {
  const {
    data,
    isLoading,
    isFetching,
    isError,
  } = useMinuteCandleQuery({ stockCode, ticScope, enabled });

  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    return data.map((candle) => ({
      date: candle.date,
      close: candle.close,
      volume: candle.volume,
    }));
  }, [data]);

  const hasData = chartData.length > 0;
  const latestClose = chartData.at(-1)?.close;
  const loading = !enabled || isLoading || isFetching;

  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
        차트 데이터를 불러오는 중입니다...
      </div>
    );
  }

  if (isError || !hasData) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-red-500 dark:text-red-400">
        분봉 차트를 불러오는데 실패했습니다.
      </div>
    );
  }

  const maxVolume = Math.max(...chartData.map((item) => item.volume), 0);

  return (
    <div className="relative h-80 w-full">
      {latestClose !== undefined && (
        <span className="absolute right-4 top-3 rounded-full bg-zinc-900/90 px-3 py-1 text-xs font-semibold text-white shadow-sm dark:bg-white/90 dark:text-zinc-900">
          {formatNumber(latestClose)}원
        </span>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 8, left: 0, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatTick}
            minTickGap={20}
            tick={{ fontSize: 11, fill: "currentColor" }}
          />
          <YAxis
            yAxisId="price"
            tick={{ fontSize: 11, fill: "currentColor" }}
            domain={["dataMin", "dataMax"]}
            allowDecimals={false}
          />
          <YAxis
            yAxisId="volume"
            orientation="right"
            tick={{ fontSize: 11, fill: "currentColor" }}
            allowDecimals={false}
            width={56}
            domain={[0, maxVolume * 1.2]}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              borderColor: "rgba(148,163,184,0.4)",
            }}
            labelFormatter={(label) => `시간: ${label}`}
            formatter={(value, key) => {
              if (key === "close") {
                return [`${formatNumber(value)}원`, "종가"];
              }
              if (key === "volume") {
                return [formatNumber(value), "거래량"];
              }
              return [value, key];
            }}
          />
          <Bar
            yAxisId="volume"
            dataKey="volume"
            barSize={8}
            fill="rgba(148,163,184,0.5)"
            radius={[4, 4, 0, 0]}
          />
          <Line
            yAxisId="price"
            type="monotone"
            dataKey="close"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
