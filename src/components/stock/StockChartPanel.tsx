"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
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

const MINUTE_WINDOW = 24 * 60; // 24시간(1분봉)
const DAY_WINDOW = 90; // 약 3개월
const WEEK_WINDOW = 52; // 1년
const MONTH_WINDOW = 36; // 3년
const YEAR_WINDOW = 10; // 최근 10년

const limitChartData = <T extends { date: string }>(
  data: T[],
  timeframe: ChartTimeframe
): T[] => {
  if (!data.length) {
    return data;
  }

  switch (timeframe) {
    case "MINUTE":
      return data.slice(-MINUTE_WINDOW);
    case "DAY":
      return data.slice(-DAY_WINDOW);
    case "WEEK":
      return data.slice(-WEEK_WINDOW);
    case "MONTH":
      return data.slice(-MONTH_WINDOW);
    case "YEAR":
      return data.slice(-YEAR_WINDOW);
    default:
      return data;
  }
};

const formatAxisLabel = (
  timeframe: ChartTimeframe,
  rawValue: string,
  index: number
) => {
  if (!rawValue) {
    return "";
  }

  if (timeframe === "MINUTE") {
    return rawValue.split(" ")[1] ?? rawValue.slice(-5);
  }

  if (timeframe === "DAY" || timeframe === "WEEK") {
    return rawValue.slice(5);
  }

  if (timeframe === "MONTH") {
    return rawValue.slice(0, 7); // YYYY-MM
  }

  if (timeframe === "YEAR") {
    return rawValue.slice(0, 4);
  }

  return rawValue;
};

const formatTooltipLabel = (
  timeframe: ChartTimeframe,
  rawLabel: string
) => {
  if (!rawLabel) {
    return "";
  }

  if (timeframe === "MINUTE") {
    return rawLabel;
  }

  if (timeframe === "DAY" || timeframe === "WEEK") {
    return rawLabel;
  }

  if (timeframe === "MONTH") {
    const [year, month] = rawLabel.split("-");
    return year && month
      ? `${year}년 ${Number(month)}월`
      : rawLabel;
  }

  if (timeframe === "YEAR") {
    return `${rawLabel.slice(0, 4)}년`;
  }

  return rawLabel;
};

const formatYAxisTick = (value: number | string) =>
  new Intl.NumberFormat("ko-KR", {
    maximumFractionDigits: 0,
  }).format(Number(value));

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
  const limitedData = useMemo(
    () => limitChartData(chartData, chartTimeframe),
    [chartData, chartTimeframe]
  );

  const chartPoints = useMemo(
    () =>
      limitedData.map((item, index) => ({
        ...item,
        rawDate: item.date,
        displayDate: formatAxisLabel(chartTimeframe, item.date, index),
      })),
    [limitedData, chartTimeframe]
  );

  const priceDomain = useMemo(() => {
    if (chartTimeframe !== "MINUTE" || chartPoints.length === 0) {
      return ["auto", "auto"] as const;
    }
    const prices = chartPoints.map((point) => point.close);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
      return ["auto", "auto"] as const;
    }
    const padding = (max - min) * 0.05 || min * 0.01;
    return [min - padding, max + padding] as const;
  }, [chartPoints, chartTimeframe]);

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
        {chartPoints.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            {isFetchingChart ? "차트를 불러오는 중입니다..." : "차트 데이터가 없습니다."}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartPoints} margin={{ top: 12, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e4e4e7" />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 12, fill: "#475467" }}
                minTickGap={12}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />
              <YAxis
                orientation="right"
                tickFormatter={(value) => formatYAxisTick(value)}
                tick={{ fontSize: 12, fill: "#475467" }}
                axisLine={false}
                tickLine={false}
                width={70}
                domain={priceDomain}
                yAxisId="price"
              />
              <YAxis
                hide
                yAxisId="volume"
                orientation="left"
                domain={[0, "auto"]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.75rem",
                  border: "1px solid rgba(24,24,27,0.1)",
                }}
                labelFormatter={(label, payload) => {
                  const rawValue =
                    payload && payload[0]
                      ? (payload[0].payload.rawDate as string)
                      : (label as string);
                  return formatTooltipLabel(chartTimeframe, rawValue);
                }}
                formatter={(value: number | string) => formatYAxisTick(value)}
              />
              <Bar
                yAxisId="volume"
                dataKey="volume"
                barSize={8}
                fill="#c7d2fe"
                radius={[2, 2, 0, 0]}
                opacity={0.7}
              />
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="close"
                stroke="#4f46e5"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
