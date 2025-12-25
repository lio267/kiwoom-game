"use client";

import { useMemo, useEffect, useState } from "react";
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

// 다크모드에서 형광/네온 색상 사용
const CHART_COLORS = {
  light: {
    up: { stroke: "#e11d48", fillStart: "rgba(225, 29, 72, 0.3)", fillEnd: "rgba(225, 29, 72, 0.02)" },
    down: { stroke: "#2563eb", fillStart: "rgba(37, 99, 235, 0.3)", fillEnd: "rgba(37, 99, 235, 0.02)" },
  },
  dark: {
    // 네온/형광 색상 - 더 밝고 생생함
    up: { stroke: "#ff4d6d", fillStart: "rgba(255, 77, 109, 0.4)", fillEnd: "rgba(255, 77, 109, 0.05)" },
    down: { stroke: "#00d4ff", fillStart: "rgba(0, 212, 255, 0.4)", fillEnd: "rgba(0, 212, 255, 0.05)" },
  },
};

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
      className="rounded-xl border border-border bg-card px-3 py-2 shadow-lg dark:bg-[#161b22]"
    >
      <p className="mb-1 text-xs font-medium text-muted-foreground">
        {dateFormatter.format(new Date(label as string))}
      </p>
      <div className="flex items-center gap-2 text-sm">
        <span
          className={cn(
            "font-semibold tabular-nums",
            isPositive
              ? "text-rose-500 dark:text-[#ff4d6d]"
              : "text-blue-500 dark:text-[#00d4ff]"
          )}
        >
          {isPositive ? "+" : ""}
          {row.percent.toFixed(2)}%
        </span>
        <span className="text-border">|</span>
        <span className="font-medium tabular-nums text-foreground">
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
  // 다크모드 감지
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // 초기 테마 확인
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkDark();

    // 테마 변경 감지
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  // 상승/하락 판단
  const trend = useMemo(() => {
    if (data.length < 2) return { direction: "neutral" as const, change: 0 };
    const lastPercent = data[data.length - 1]?.percent ?? 0;
    return {
      direction: lastPercent >= 0 ? ("up" as const) : ("down" as const),
      change: lastPercent,
    };
  }, [data]);

  // 그라디언트 색상 - 다크모드에서 네온 색상 사용
  const gradientId = useMemo(() => `sparkline-gradient-${Math.random().toString(36).slice(2, 8)}`, []);
  const colors = isDark ? CHART_COLORS.dark : CHART_COLORS.light;
  const colorSet = trend.direction === "up" ? colors.up : colors.down;
  const strokeColor = colorSet.stroke;
  const fillColorStart = colorSet.fillStart;
  const fillColorEnd = colorSet.fillEnd;

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center text-sm text-muted-foreground",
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
      className="animate-pulse rounded-lg bg-secondary dark:bg-[#161b22]"
      style={{ height }}
    />
  );
}
