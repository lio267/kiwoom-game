"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { cn } from "@/lib/utils";
import { chartTheme } from "@/theme/chart";

export interface SparklinePoint {
  date: string;
  percent: number;
  close: number;
}

interface SimpleSparklineProps {
  data: SparklinePoint[];
  height?: number;
  showTooltip?: boolean;
  className?: string;
}

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

const priceFormatter = new Intl.NumberFormat("ko-KR", {
  style: "decimal",
  maximumFractionDigits: 0,
});

function CustomTooltip({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) {
  if (!active || !payload?.length) {
    return null;
  }

  const row = payload[0]?.payload as SparklinePoint | undefined;
  if (!row) return null;

  const isPositive = row.percent >= 0;

  return (
    <div
      className="rounded-xl border bg-white/95 px-3 py-2 shadow-lg backdrop-blur-sm dark:bg-zinc-900/95"
      style={{ borderColor: chartTheme.tooltipBorder }}
    >
      <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {dateFormatter.format(new Date(label as string))}
      </p>
      <div className="flex items-center gap-2 text-sm">
        <span
          className={cn(
            "font-semibold tabular-nums",
            isPositive
              ? "text-rose-600 dark:text-rose-400"
              : "text-blue-600 dark:text-blue-400"
          )}
        >
          {isPositive ? "+" : ""}
          {row.percent.toFixed(2)}%
        </span>
        <span className="text-zinc-300 dark:text-zinc-600">|</span>
        <span className="font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
          {priceFormatter.format(row.close)}원
        </span>
      </div>
    </div>
  );
}

export function SimpleSparkline({
  data,
  height = 200,
  showTooltip = true,
  className,
}: SimpleSparklineProps) {
  // 상승/하락 판단
  const trend = useMemo(() => {
    if (data.length < 2) return { direction: "neutral" as const, change: 0 };
    const lastPercent = data[data.length - 1]?.percent ?? 0;
    return {
      direction: lastPercent >= 0 ? ("up" as const) : ("down" as const),
      change: lastPercent,
    };
  }, [data]);

  // 그라디언트 색상
  const gradientId = useMemo(() => `sparkline-gradient-${Math.random().toString(36).slice(2, 8)}`, []);
  const strokeColor = trend.direction === "up" ? "#e11d48" : "#2563eb";
  const fillColorStart = trend.direction === "up" ? "rgba(225, 29, 72, 0.3)" : "rgba(37, 99, 235, 0.3)";
  const fillColorEnd = trend.direction === "up" ? "rgba(225, 29, 72, 0.02)" : "rgba(37, 99, 235, 0.02)";

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center text-sm text-zinc-400",
          className
        )}
        style={{ height }}
      >
        차트 데이터가 없습니다
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillColorStart} />
              <stop offset="100%" stopColor={fillColorEnd} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            hide
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            hide
            domain={["dataMin - 1", "dataMax + 1"]}
            axisLine={false}
            tickLine={false}
          />
          {showTooltip && (
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: chartTheme.grid, strokeWidth: 1 }}
            />
          )}
          <Area
            type="monotone"
            dataKey="percent"
            stroke={strokeColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// 로딩 스켈레톤
export function SparklineSkeleton({ height = 200 }: { height?: number }) {
  return (
    <div
      className="animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800"
      style={{ height }}
    />
  );
}
