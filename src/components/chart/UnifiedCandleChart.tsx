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

// 새로운 훅 및 컴포넌트 사용
import { useChartWithFallback } from "@/hooks/chart/useChartData";
import { ChartFallback } from "@/components/chart/ChartFallback";

// 클라이언트 안전한 유틸리티 (Kiwoom API 호출 없음)
import {
  buildIndexTicks,
  buildYearMarkers,
  formatXAxisLabel,
  getVisibleCandles,
  maxTicksByTimeframe,
} from "@/lib/chart/chart-utils";
import type { ChartTimeframe, MinuteScope } from "@/types";

interface UnifiedCandleChartProps {
  stockCode: string;
  timeframe: ChartTimeframe;
  minuteScope?: MinuteScope;
  enabled?: boolean;
  /** 분봉 실패 시 일봉 폴백 비활성화 */
  disableMinuteFallback?: boolean;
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
  prev.enabled === next.enabled &&
  prev.disableMinuteFallback === next.disableMinuteFallback;

export const UnifiedCandleChart = memo(function UnifiedCandleChart({
  stockCode,
  timeframe,
  minuteScope = "1",
  enabled = true,
  disableMinuteFallback = false,
}: UnifiedCandleChartProps) {
  // 새로운 훅 사용 (서킷브레이커, 캐시, stale fallback 통합)
  const {
    data,
    isLoading,
    isFetching,
    isError,
    isStale,
    error,
    cachedAt,
    is8050Cooldown,
    cooldownRemainingMs,
    cooldownUntil,
    refetch,
    activeTimeframe,
    isFallback,
    setDisableFallback,
  } = useChartWithFallback({
    stockCode,
    timeframe,
    minuteScope,
    enabled,
  });

  // 폴백 비활성화 설정 반영
  useMemo(() => {
    if (disableMinuteFallback) {
      setDisableFallback(true);
    }
  }, [disableMinuteFallback, setDisableFallback]);

  const chartDataMemo = useMemo(() => data, [data]);
  const displayTimeframe = isFallback ? activeTimeframe : timeframe;

  const visibleCandles = useMemo(() => {
    if (chartDataMemo.length === 0) {
      return [];
    }
    return getVisibleCandles(chartDataMemo, displayTimeframe);
  }, [chartDataMemo, displayTimeframe]);

  const chartData = useMemo(() => {
    return visibleCandles.map((candle, idx) => ({
      ...candle,
      idx,
    }));
  }, [visibleCandles]);

  const yearMarkers = useMemo(() => {
    if (displayTimeframe !== "MONTH" || visibleCandles.length === 0) {
      return [];
    }
    return buildYearMarkers(visibleCandles);
  }, [visibleCandles, displayTimeframe]);

  const maxTicks = maxTicksByTimeframe[displayTimeframe];
  const ticks = buildIndexTicks(chartData.length, maxTicks);

  const priceMeta = useMemo(() => {
    if (chartData.length === 0 || displayTimeframe !== "MINUTE") {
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
  }, [chartData, displayTimeframe]);

  const hasData = chartData.length > 0;

  // ChartFallback으로 감싸서 에러/stale 상태 처리
  return (
    <ChartFallback
      error={error}
      isStale={isStale}
      hasData={hasData}
      isLoading={isLoading}
      isFetching={isFetching}
      cachedAt={cachedAt}
      is8050Cooldown={is8050Cooldown}
      cooldownRemainingMs={cooldownRemainingMs}
      cooldownUntil={cooldownUntil}
      onRetry={refetch}
      isFallbackToDaily={isFallback && activeTimeframe === "DAY"}
      onDisableFallback={() => setDisableFallback(true)}
    >
      {hasData && (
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
                  return candle ? formatXAxisLabel(displayTimeframe, candle.date) : "";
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
              {displayTimeframe === "MONTH" && yearMarkers.length > 0 && (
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
      )}
    </ChartFallback>
  );
}, arePropsEqual);

UnifiedCandleChart.displayName = "UnifiedCandleChart";
