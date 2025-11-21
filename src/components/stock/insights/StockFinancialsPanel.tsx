"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SectionCard } from "@/components/common/SectionCard";
import {
  formatCompactNumber,
  formatNumber,
  formatPercent,
} from "@/lib/utils";
import type { StockInsightsPayload } from "@/types/insights";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";

type FinancialsPanelProps = {
  financials: StockInsightsPayload["financials"];
  isLoading?: boolean;
};

const CHART_DIVISOR = 1000;
const DIVIDED_UNIT_LABEL = "억원";

const formatDividedValue = (value: number) =>
  `${formatNumber(value * CHART_DIVISOR, "0")}${DIVIDED_UNIT_LABEL}`;

type RangeOption = "annual" | "quarterly";

export function StockFinancialsPanel({
  financials,
  isLoading,
}: FinancialsPanelProps) {
  const [range, setRange] = useState<RangeOption>("annual");
  const series = useMemo(
    () => financials[range] ?? [],
    [financials, range]
  );
  const chartData = useMemo(
    () =>
      series
        .slice(-6)
        .map((period) => ({
          label: period.period,
          revenue: period.revenue / CHART_DIVISOR,
          operatingIncome: period.operatingIncome / CHART_DIVISOR,
          netIncome: period.netIncome / CHART_DIVISOR,
          operatingMargin: period.operatingMargin,
        })),
    [series]
  );
  const latest = series.at(-1);

  return (
    <SectionCard
      title="재무제표·컨센서스"
      description="매출/이익 추이를 차트로 확인하고 증권사 컨센서스를 함께 비교하세요."
      padding="md"
      titleSpacing="normal"
      action={
        <ToggleGroup
          value={range}
          onValueChange={(value) => setRange((value as RangeOption) ?? "annual")}
          size="sm"
        >
          <ToggleGroupItem value="annual">연간</ToggleGroupItem>
          <ToggleGroupItem value="quarterly">분기</ToggleGroupItem>
        </ToggleGroup>
      }
    >
      {isLoading ? (
        <p className="py-10 text-center text-sm text-zinc-500">
          재무 데이터를 불러오는 중입니다...
        </p>
      ) : chartData.length === 0 ? (
        <p className="py-10 text-center text-sm text-zinc-500">
          표시할 재무 데이터가 없습니다.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, left: 0, bottom: 0, right: 10 }}
              >
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(148,163,184,0.4)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  minTickGap={12}
                />
                <YAxis
                  yAxisId="revenue"
                  tickFormatter={(value: number) => formatNumber(value, "0")}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  label={{
                    value: DIVIDED_UNIT_LABEL,
                    angle: -90,
                    position: "insideLeft",
                    fill: "#9ca3af",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  yAxisId="margin"
                  orientation="right"
                  tickFormatter={(value: number) => `${value}%`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  domain={[0, "auto"]}
                />
                <Tooltip
                  formatter={(value: number, name) => {
                    if (name === "영업이익" || name === "매출" || name === "순이익") {
                      return formatDividedValue(value);
                    }
                    return `${value}%`;
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="revenue"
                  dataKey="revenue"
                  name="매출"
                  fill="#c7d2fe"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="revenue"
                  dataKey="operatingIncome"
                  name="영업이익"
                  fill="#818cf8"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="margin"
                  type="monotone"
                  dataKey="operatingMargin"
                  name="영업이익률"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {latest && (
            <dl className="grid gap-4 rounded-2xl border border-zinc-200/70 bg-white/60 p-4 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40 sm:grid-cols-4">
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  영업이익률
                </dt>
                <dd className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {formatPercent(latest.operatingMargin, 1)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  순이익률
                </dt>
                <dd className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {formatPercent(latest.netMargin, 1)}
                </dd>
              </div>
              <div>
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                부채비율
              </dt>
              <dd className="text-lg font-semibold text-zinc-900 dark:text-white">
                {formatPercent(latest.debtRatio, 1, "-", false)}
              </dd>
            </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-zinc-500">
                  잉여현금흐름
                </dt>
                <dd className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {formatCompactNumber(latest.freeCashFlow, 1)}
                </dd>
              </div>
            </dl>
          )}

          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              컨센서스 업데이트
            </p>
            {financials.consensus.length === 0 ? (
              <p className="mt-2 text-sm text-zinc-500">컨센서스 정보가 없습니다.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {financials.consensus.map((entry) => (
                  <li
                    key={`${entry.broker}-${entry.updatedAt}`}
                    className="rounded-2xl border border-zinc-200/70 bg-white/60 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {entry.broker}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {entry.updatedAt} · {entry.rating}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                        목표가 {formatNumber(entry.targetPrice)}원
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                      {entry.summary}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
