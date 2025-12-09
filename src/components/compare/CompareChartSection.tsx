"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Props as DefaultLegendContentProps } from "recharts/types/component/DefaultLegendContent";
import { SectionCard } from "@/components/common/SectionCard";
import { cn } from "@/lib/utils";
import type { CompareStockResponse } from "@/types";
import { ComparePeriodToggle } from "./ComparePeriodToggle";
import { chartSeriesPalette, chartTheme } from "@/theme/chart";

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

type CompareChartProps = {
  stocks: CompareStockResponse[];
  isLoading: boolean;
  isRefreshing: boolean;
  hasEnoughSelection: boolean;
  pendingCodes: string[];
  loadingStatuses: Record<string, "loading" | "delayed" | "timeout">;
};

const renderLegend = ({ payload }: DefaultLegendContentProps) => {
  if (!payload?.length) {
    return null;
  }
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
      {payload.map((entry, index) => {
        const dataKey =
          typeof entry.dataKey === "function"
            ? `fn-${index}`
            : String(entry.dataKey ?? index);
        return (
          <li key={dataKey} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span>{entry.value}</span>
          </li>
        );
      })}
    </ul>
  );
};

export function CompareChartSection({
  stocks,
  isLoading,
  isRefreshing,
  hasEnoughSelection,
  pendingCodes,
  loadingStatuses,
}: CompareChartProps) {
  const compareData = stocks.length > 0 ? stocks : null;
  const chartData = useMemo(() => {
    if (!compareData) {
      return [];
    }
    const dateMap = new Map<string, Record<string, number>>();
    compareData.forEach((stock) => {
      stock.history.forEach((point) => {
        if (!dateMap.has(point.date)) {
          dateMap.set(point.date, {});
        }
        dateMap.get(point.date)![stock.code] = point.percent;
      });
    });
    return Array.from(dateMap.entries())
      .map(([date, values]) => ({
        date,
        ...values,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [compareData]);

  return (
    <SectionCard
      title="수익률 비교"
      description="선택한 기간 동안 종목별 % 변동을 오버레이로 확인하세요."
      action={<ComparePeriodToggle />}
      titleSpacing="relaxed"
    >
      {isLoading && (
        <p className="py-8 text-center text-sm text-zinc-500">
          차트를 불러오는 중입니다...
        </p>
      )}
      {!isLoading && !hasEnoughSelection && (
        <p className="py-8 text-center text-sm text-zinc-500">
          최소 2개 이상의 종목을 선택하면 차트가 표시됩니다.
        </p>
      )}
      {!isLoading && hasEnoughSelection && chartData.length > 0 && compareData && (
        <div className="relative h-[420px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 24, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="4 4" stroke={chartTheme.grid} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: chartTheme.axis }}
                tickFormatter={(value: string) =>
                  dateFormatter.format(new Date(value))
                }
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: chartTheme.axis }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value: number) => `${value.toFixed(1)}%`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: `1px solid ${chartTheme.tooltipBorder}`,
                  background: chartTheme.tooltipBg,
                  boxShadow: "0 20px 25px -5px rgba(15,23,42,0.08)",
                }}
                formatter={(value: number) => `${value.toFixed(2)}%`}
                labelFormatter={(value: string) =>
                  dateFormatter.format(new Date(value))
                }
              />
              <Legend
                verticalAlign="top"
                align="left"
                iconType="circle"
                content={renderLegend}
              />
              {compareData.map((stock, index) => (
                <Line
                  key={stock.code}
                  type="monotone"
                  dataKey={stock.code}
                  name={`${stock.name} (${stock.code})`}
                  stroke={
                    chartSeriesPalette[index % chartSeriesPalette.length]
                  }
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          {isRefreshing && (
            <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-xs font-medium text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
              데이터 업데이트 중...
            </div>
          )}
        </div>
      )}
      {pendingCodes.length > 0 && (
        <div className="mt-4 space-y-2 rounded-2xl border border-dashed border-zinc-200/70 bg-white/60 p-4 text-xs text-zinc-500 dark:border-zinc-800/70 dark:bg-zinc-950/40">
          <p className="font-medium text-zinc-600 dark:text-zinc-300">
            {pendingCodes.length}개 종목의 데이터를 추가로 불러오는 중입니다.
          </p>
          <div className="flex flex-wrap gap-2">
            {pendingCodes.map((code) => {
              const status = loadingStatuses[code] ?? "loading";
              const label =
                status === "timeout"
                  ? "데이터 지연"
                  : status === "delayed"
                    ? "로드 지연"
                    : "불러오는 중";
              return (
                <span
                  key={code}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 text-[11px] font-medium dark:border-zinc-700"
                >
                  <span className="font-mono">{code}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5",
                      status === "timeout"
                        ? "bg-rose-50 text-rose-500 dark:bg-rose-500/20 dark:text-rose-200"
                        : status === "delayed"
                          ? "bg-amber-50 text-amber-600 dark:bg-amber-500/20 dark:text-amber-200"
                          : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"
                    )}
                  >
                    {label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
