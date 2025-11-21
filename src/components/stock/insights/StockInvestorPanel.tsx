"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SectionCard } from "@/components/common/SectionCard";
import {
  formatCompactNumber,
  formatNumber,
  formatSignedNumber,
} from "@/lib/utils";
import type { StockInsightsPayload } from "@/types/insights";

type InvestorPanelProps = {
  investors: StockInsightsPayload["investors"];
  updatedAt?: string;
  isLoading?: boolean;
};

const palette = {
  individual: "#f97316",
  foreign: "#2563eb",
  institution: "#16a34a",
};

const trendClass = (value?: number | null) => {
  if (!value) {
    return "text-zinc-900 dark:text-zinc-50";
  }
  if (value > 0) {
    return "text-rose-500";
  }
  if (value < 0) {
    return "text-sky-500";
  }
  return "text-zinc-900 dark:text-zinc-50";
};

export function StockInvestorPanel({
  investors,
  updatedAt,
  isLoading,
}: InvestorPanelProps) {
  const chartPoints = investors.netFlows.map((point) => ({
    date: point.date.slice(5),
    individual: point.individual,
    foreign: point.foreign,
    institution: point.institution,
  }));

  const latestFlow = investors.netFlows.at(-1);
  const latestProgram = investors.programTrading.at(-1);
  const latestShort = investors.shortSale.at(-1);

  return (
    <SectionCard
      title="수급 분석"
      description="투자주체별 순매수와 프로그램/공매도 동향을 함께 모니터링합니다."
      padding="md"
      titleSpacing="normal"
    >
      {isLoading ? (
        <p className="py-10 text-center text-sm text-zinc-500">
          수급 데이터를 불러오는 중입니다...
        </p>
      ) : chartPoints.length === 0 ? (
        <p className="py-10 text-center text-sm text-zinc-500">
          표시할 수급 데이터가 없습니다.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartPoints}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="flowIndividual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.individual} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={palette.individual} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="flowForeign" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.foreign} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={palette.foreign} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="flowInstitution" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.institution} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={palette.institution} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.4)" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                />
                <YAxis
                  tickFormatter={(value: number) =>
                    formatNumber(Number(value), "0")
                  }
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => `${formatSignedNumber(Number(value))} 주`}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="individual"
                  name="개인"
                  stroke={palette.individual}
                  fill="url(#flowIndividual)"
                />
                <Area
                  type="monotone"
                  dataKey="foreign"
                  name="외국인"
                  stroke={palette.foreign}
                  fill="url(#flowForeign)"
                />
                <Area
                  type="monotone"
                  dataKey="institution"
                  name="기관"
                  stroke={palette.institution}
                  fill="url(#flowInstitution)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                개인 순매수
              </dt>
              <dd className={`text-lg font-semibold ${trendClass(latestFlow?.individual)}`}>
                {formatSignedNumber(latestFlow?.individual)} 주
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                외국인 순매수
              </dt>
              <dd className={`text-lg font-semibold ${trendClass(latestFlow?.foreign)}`}>
                {formatSignedNumber(latestFlow?.foreign)} 주
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                기관 순매수
              </dt>
              <dd className={`text-lg font-semibold ${trendClass(latestFlow?.institution)}`}>
                {formatSignedNumber(latestFlow?.institution)} 주
              </dd>
            </div>
          </dl>

          <div className="grid gap-4 rounded-2xl border border-zinc-200/70 bg-white/60 p-4 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                프로그램 매매(억)
              </p>
              {latestProgram ? (
                <div className="mt-1 space-y-1">
                  <p className={`text-base font-semibold ${trendClass(latestProgram.arbitrage)}`}>
                    차익 {formatSignedNumber(latestProgram.arbitrage)}억
                  </p>
                  <p className={`text-sm ${trendClass(latestProgram.nonArbitrage)}`}>
                    비차익 {formatSignedNumber(latestProgram.nonArbitrage)}억
                  </p>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">데이터 없음</p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                공매도 동향
              </p>
              {latestShort ? (
                <div className="mt-1 space-y-1">
                  <p className="text-base font-semibold text-zinc-900 dark:text-white">
                    거래량 {formatCompactNumber(latestShort.volume, 1)}주
                  </p>
                  <p className="text-sm text-zinc-500">
                    잔고 {formatCompactNumber(latestShort.balance, 1)}주
                  </p>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">데이터 없음</p>
              )}
            </div>
          </div>

          {updatedAt && (
            <p className="text-xs text-zinc-400">
              업데이트: {new Date(updatedAt).toLocaleString("ko-KR")}
            </p>
          )}
        </div>
      )}
    </SectionCard>
  );
}
