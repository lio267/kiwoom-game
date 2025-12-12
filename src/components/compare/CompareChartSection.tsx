"use client";

import { useMemo, useState } from "react";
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
import type { TooltipProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { SectionCard } from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CompareStockResponse, ComparePeriod } from "@/types";
import { ComparePeriodToggle } from "./ComparePeriodToggle";
import { PerformanceInsightsPanel } from "./PerformanceInsightsPanel";
import {
  generatePerformanceInsights,
  PERIOD_LABELS,
} from "@/lib/compare/insights";
import { chartSeriesPalette, chartTheme } from "@/theme/chart";

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

/** 금액 포맷터 (1,000원 형식) */
const priceFormatter = new Intl.NumberFormat("ko-KR", {
  style: "decimal",
  maximumFractionDigits: 0,
});

type CompareChartProps = {
  stocks: CompareStockResponse[];
  isLoading: boolean;
  isRefreshing: boolean;
  hasEnoughSelection: boolean;
  pendingCodes: string[];
  loadingStatuses: Record<string, "loading" | "delayed" | "timeout">;
  period?: ComparePeriod;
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
  period = "1M",
}: CompareChartProps) {
  const [showInsights, setShowInsights] = useState(false);

  const compareData = stocks.length > 0 ? stocks : null;

  // 차트 데이터: 수익률(%)과 종가(close) 모두 포함
  const chartData = useMemo(() => {
    if (!compareData) {
      return [];
    }
    // dateMap: { [date]: { [code]: percent, [code_close]: close } }
    const dateMap = new Map<string, Record<string, number>>();
    compareData.forEach((stock) => {
      stock.history.forEach((point) => {
        if (!dateMap.has(point.date)) {
          dateMap.set(point.date, {});
        }
        const record = dateMap.get(point.date)!;
        record[stock.code] = point.percent;
        record[`${stock.code}_close`] = point.close;
      });
    });
    return Array.from(dateMap.entries())
      .map(([date, values]) => ({
        date,
        ...values,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [compareData]);

  // 커스텀 Tooltip 컴포넌트
  const CustomTooltip = useMemo(() => {
    if (!compareData) return undefined;

    // 종목별 색상 매핑 (인덱스 기반)
    const stocksWithColor = compareData.map((stock, index) => ({
      ...stock,
      color: chartSeriesPalette[index % chartSeriesPalette.length],
    }));

    return function TooltipContent({
      active,
      payload,
      label,
    }: TooltipProps<ValueType, NameType>) {
      if (!active || !payload?.length) {
        return null;
      }

      // payload[0].payload에서 전체 row 데이터 추출
      const row = payload[0]?.payload as Record<string, number | string> | undefined;
      if (!row) return null;

      return (
        <div
          className="rounded-2xl border bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm dark:bg-zinc-900/95"
          style={{ borderColor: chartTheme.tooltipBorder }}
        >
          {/* 날짜 헤더 */}
          <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {dateFormatter.format(new Date(label as string))}
          </p>

          {/* 종목별 데이터 - compareData를 순회하여 row에서 값 추출 */}
          <div className="space-y-1.5">
            {stocksWithColor.map((stock) => {
              const percent = row[stock.code] as number | undefined;
              const close = row[`${stock.code}_close`] as number | undefined;

              // 데이터가 없으면 해당 종목 스킵
              if (percent === undefined) return null;

              const isPositive = percent >= 0;

              return (
                <div key={stock.code} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: stock.color }}
                  />
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {stock.name} ({stock.code})
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 tabular-nums">
                    <span
                      className={cn(
                        "font-semibold",
                        isPositive
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-blue-600 dark:text-blue-400"
                      )}
                    >
                      {isPositive ? "+" : ""}
                      {percent.toFixed(2)}%
                    </span>
                    {close !== undefined && (
                      <>
                        <span className="text-zinc-300 dark:text-zinc-600">|</span>
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {priceFormatter.format(close)}원
                        </span>
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    };
  }, [compareData]);

  // 인사이트 생성
  const periodLabel = PERIOD_LABELS[period] ?? period;
  const insights = useMemo(
    () => generatePerformanceInsights(stocks, { periodLabel }),
    [stocks, periodLabel]
  );

  // 인사이트 버튼 비활성화 여부
  const isInsightDisabled = !hasEnoughSelection || isLoading;

  return (
    <SectionCard
      title="수익률 비교"
      description="선택한 기간 동안 종목별 % 변동을 오버레이로 확인하세요."
      action={
        <div className="flex items-center gap-2">
          <ComparePeriodToggle />
          <Button
            variant={showInsights ? "primary" : "outline"}
            size="sm"
            onClick={() => setShowInsights((v) => !v)}
            disabled={isInsightDisabled}
            className={cn(
              "shrink-0 text-xs",
              showInsights && "ring-1 ring-indigo-200 dark:ring-indigo-800"
            )}
          >
            <span className="mr-1">💡</span>
            {showInsights ? "인사이트 숨기기" : "인사이트 보기"}
          </Button>
        </div>
      }
      titleSpacing="relaxed"
    >
      {isLoading && (
        <p className="py-8 text-center text-sm text-zinc-500">
          차트를 불러오는 중입니다...
        </p>
      )}
      {!isLoading && !hasEnoughSelection && (
        <div className="py-8 text-center">
          <p className="text-sm text-zinc-500">
            종목을 선택하면 차트가 표시됩니다.
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            인사이트는 최소 2개 종목부터 확인할 수 있어요.
          </p>
        </div>
      )}
      {!isLoading && hasEnoughSelection && chartData.length > 0 && compareData && (
        <>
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
                  content={CustomTooltip}
                  cursor={{ stroke: chartTheme.grid, strokeWidth: 1 }}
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

          {/* 인사이트 패널: 초기 로딩 시에만 Skeleton 표시, 백그라운드 새로고침 시에는 기존 데이터 유지 */}
          {showInsights && (
            <PerformanceInsightsPanel
              insights={insights}
              periodLabel={periodLabel}
              isLoading={isLoading}
              hasEnoughStocks={hasEnoughSelection}
              showGrouped={true}
            />
          )}
        </>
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
