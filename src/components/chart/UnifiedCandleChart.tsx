"use client";

import { memo, useMemo } from "react";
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
import type { ValueType } from "recharts/types/component/DefaultTooltipContent";
import { useCandleData } from "@/hooks/kiwoom/useCandleData";
import {
  buildIndexTicks,
  buildYearMarkers,
  formatXAxisLabel,
  getVisibleCandles,
  maxTicksByTimeframe,
} from "@/lib/kiwoom/chart";
import type { ChartTimeframe, MinuteScope } from "@/types/chart";

interface UnifiedCandleChartProps {
  stockCode: string;
  timeframe: ChartTimeframe;
  minuteScope?: MinuteScope;
  enabled?: boolean;
}

const toPositiveNumber = (value: number | string) => {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) {
    return 0;
  }
  return Math.abs(numeric);
};

const formatPriceLabel = (value: number | string) =>
  toPositiveNumber(value).toLocaleString("ko-KR");

const toPrimitiveValue = (value: ValueType): number | string => {
  if (Array.isArray(value)) {
    const [first] = value;
    return first ?? 0;
  }
  return value ?? 0;
};

const arePropsEqual = (
  prev: Readonly<UnifiedCandleChartProps>,
  next: Readonly<UnifiedCandleChartProps>
) =>
  prev.stockCode === next.stockCode &&
  prev.timeframe === next.timeframe &&
  prev.minuteScope === next.minuteScope &&
  prev.enabled === next.enabled;

export const UnifiedCandleChart = memo(function UnifiedCandleChart({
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

  const chartDataMemo = useMemo(() => data, [data]);
  const visibleCandles = useMemo(() => {
    if (chartDataMemo.length === 0) {
      return [];
    }
    return getVisibleCandles(chartDataMemo, timeframe);
  }, [chartDataMemo, timeframe]);

  const chartData = useMemo(() => {
    return visibleCandles.map((candle, idx) => ({
      ...candle,
      idx,
    }));
  }, [visibleCandles]);

  const yearMarkers = useMemo(() => {
    if (timeframe !== "MONTH" || visibleCandles.length === 0) {
      return [];
    }
    return buildYearMarkers(visibleCandles);
  }, [visibleCandles, timeframe]);

  const maxTicks = maxTicksByTimeframe[timeframe];
  const ticks = buildIndexTicks(chartData.length, maxTicks);
  const priceMeta = useMemo(() => {
    if (chartData.length === 0 || timeframe !== "MINUTE") {
      return {
        domain: ["dataMin", "dataMax"] as ["dataMin", "dataMax"],
        stats: null as null | {
          min: number;
          max: number;
          gap: number;
          padding: number;
        },
      };
    }

    const closes = chartData.map((c) => c.close);
    const minPrice = Math.min(...closes);
    const maxPrice = Math.max(...closes);
    const spread = Math.max(1, maxPrice - minPrice || minPrice * 0.01 || 1);
    const padding = spread * 0.1;
    const domain = [minPrice - padding, maxPrice + padding] as [number, number];

    return {
      domain,
      stats: {
        min: minPrice,
        max: maxPrice,
        gap: spread,
        padding,
      },
    };
  }, [chartData, timeframe]);

  if (process.env.NODE_ENV !== "production" && timeframe === "MINUTE") {
    console.debug("[DEBUG MINUTE DATA]", chartData.map((c) => ({ date: c.date, close: c.close })).slice(-20));
    if (priceMeta.stats) {
      console.debug("[DEBUG MINUTE DOMAIN]", priceMeta.stats);
    }
  }

  const hasSourceData = chartDataMemo.length > 0;
  const shouldShowLoading =
    (!enabled && !hasSourceData) || (isLoading && !hasSourceData);
  const shouldShowError = isError && !hasSourceData;
  const isBackgroundFetching = isFetching && hasSourceData;

  if (shouldShowLoading) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-muted-foreground">
        차트 데이터를 불러오는 중입니다...
      </div>
    );
  }

  if (shouldShowError || chartData.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-destructive">
        차트 데이터를 불러오는데 실패했습니다.
      </div>
    );
  }

  return (
    <div className="relative h-96 w-full">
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
            tickFormatter={(value: number) => formatPriceLabel(value)}
            width={64}
            axisLine={false}
            tickLine={false}
            domain={priceMeta.domain}
            tickCount={5}
          />
          <Tooltip
            formatter={(value, name) => {
              const primitiveValue = toPrimitiveValue(value);
              if (name === "close") {
                return [`${formatPriceLabel(primitiveValue)}원`, "종가"];
              }
              if (name === "volume") {
                const numeric = Number(primitiveValue);
                const formatted = Number.isFinite(numeric)
                  ? numeric.toLocaleString("ko-KR")
                  : "0";
                return [formatted, "거래량"];
              }
              return [primitiveValue, name];
            }}
            labelFormatter={(value) => {
              const idx = Number(value);
              const candle = chartData[idx];
              return candle?.date ?? "";
            }}
          />
          {timeframe === "MONTH" && yearMarkers.length > 0 && (
            <XAxis
              xAxisId="year"
              dataKey="idx"
              type="number"
              axisLine={false}
              tickLine={false}
              height={20}
              ticks={yearMarkers.map((marker) => marker.idx)}
              tick={({ x, y, payload }) => {
                const marker = yearMarkers.find(
                  (m) => m.idx === payload.value
                );
                if (!marker) {
                  return <></>;
                }
                return (
                  <text
                    x={x}
                    y={y + 12}
                    textAnchor="middle"
                    fontSize={10}
                    fill="#9ca3af"
                  >
                    {marker.year}
                  </text>
                );
              }}
            />
          )}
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
      {isBackgroundFetching && (
        <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-xs font-medium text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300">
          데이터 업데이트 중...
        </div>
      )}
    </div>
  );
}, arePropsEqual);

UnifiedCandleChart.displayName = "UnifiedCandleChart";
