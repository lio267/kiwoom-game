"use client";

import { useState } from "react";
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
import { formatNumber, formatSignedNumber } from "@/lib/utils";
import { useInvestorFlow } from "@/hooks/useInvestorFlow";
import { toFlowPoints } from "@/store/useInvestorFlowStore";
import { RefreshCw, AlertTriangle, ChevronDown, ChevronUp, Lightbulb, BarChart3 } from "lucide-react";
import { InvestorInsightPanel } from "./InvestorInsightPanel";

type InvestorPanelProps = {
  stockCode?: string | null;
};

const palette = {
  individual: "#f97316",
  foreign: "#2563eb",
  institution: "#16a34a",
};

/**
 * 값에 따른 색상 클래스 반환
 * - 양수: 빨간색 (매수 우위)
 * - 음수: 파란색 (매도 우위)
 */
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

/**
 * 숫자 또는 "-" 표시 (줄바꿈 방지를 위해 숫자와 단위 붙임)
 */
const displayValue = (value?: number | null) => {
  if (value === null || value === undefined) {
    return "–";
  }
  return `${formatSignedNumber(value)}주`;
};

export function StockInvestorPanel({ stockCode }: InvestorPanelProps) {
  // 1단계: 섹션 전체 토글 (기본: 접힘)
  const [isSectionExpanded, setIsSectionExpanded] = useState(false);
  // 2단계: 인사이트 토글 (섹션 내부)
  const [showInsight, setShowInsight] = useState(false);

  const {
    data,
    cumulative5Days,
    isLoading,
    isFetching,
    isError,
    error,
    errorType,
    updatedAt,
    refetch,
  } = useInvestorFlow(stockCode, {
    enabled: Boolean(stockCode),
    refetchInterval: 60_000, // 1분마다 자동 갱신
  });

  // 차트용 데이터 포인트 생성 (최근 데이터가 오른쪽에 오도록 역순)
  const chartPoints = toFlowPoints(data)
    .slice(0, 20)
    .reverse()
    .map((point) => ({
      date: point.date.length >= 8 ? `${point.date.slice(4, 6)}/${point.date.slice(6, 8)}` : point.date,
      individual: point.individual,
      foreign: point.foreign,
      institution: point.institution,
    }));

  // 최근 1일 순매수 데이터
  const latestFlow = data[0];

  // 에러 메시지 결정
  const getErrorMessage = () => {
    switch (errorType) {
      case "auth":
        return "세션이 만료되었습니다. 페이지를 새로고침해주세요.";
      case "rateLimit":
        return "요청이 많아 잠시 후 다시 시도해주세요.";
      case "kiwoom":
        return "키움 API 오류가 발생했습니다.";
      case "server":
        return "일시적인 서버 오류입니다.";
      default:
        return error || "데이터를 불러오지 못했습니다.";
    }
  };

  // 에러 상태 렌더링
  const renderError = () => (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-amber-500" />
      <p className="mb-2 text-sm text-zinc-500">{getErrorMessage()}</p>
      <button
        onClick={() => refetch()}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
      >
        <RefreshCw className="h-4 w-4" />
        다시 시도
      </button>
    </div>
  );

  // 로딩 상태 렌더링
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
      <p className="mt-3 text-sm text-zinc-500">수급 데이터를 불러오는 중...</p>
    </div>
  );

  // 빈 데이터 상태 렌더링
  const renderEmpty = () => (
    <p className="py-10 text-center text-sm text-zinc-500">
      표시할 수급 데이터가 없습니다.
    </p>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-all dark:border-zinc-800 dark:bg-zinc-900">
      {/* 섹션 헤더 (항상 표시) - 클릭으로 토글 */}
      <button
        onClick={() => setIsSectionExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-[#1C2128]"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3182F6] text-white shadow-lg shadow-blue-500/20">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-800 dark:text-white sm:text-xl">
              수급 분석
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              투자주체별 최근 5일 누적 순매수 현황
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* 접힌 상태에서 간단한 요약 표시 */}
          {!isSectionExpanded && data.length > 0 && (
            <div className="hidden items-center gap-2 text-xs sm:flex">
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${
                cumulative5Days.individual > 0
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                  : cumulative5Days.individual < 0
                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                    : "bg-zinc-100 text-zinc-600"
              }`}>
                {`개인 ${cumulative5Days.individual > 0 ? "↑" : cumulative5Days.individual < 0 ? "↓" : "−"}`}
              </span>
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${
                cumulative5Days.foreign > 0
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                  : cumulative5Days.foreign < 0
                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                    : "bg-zinc-100 text-zinc-600"
              }`}>
                {`외국인 ${cumulative5Days.foreign > 0 ? "↑" : cumulative5Days.foreign < 0 ? "↓" : "−"}`}
              </span>
              <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${
                cumulative5Days.institution > 0
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                  : cumulative5Days.institution < 0
                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                    : "bg-zinc-100 text-zinc-600"
              }`}>
                {`기관 ${cumulative5Days.institution > 0 ? "↑" : cumulative5Days.institution < 0 ? "↓" : "−"}`}
              </span>
            </div>
          )}
          <div className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            isSectionExpanded
              ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}>
            {isSectionExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </div>
      </button>

      {/* 섹션 콘텐츠 (접기/펼치기 애니메이션) */}
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isSectionExpanded
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-zinc-100 p-6 pt-4 dark:border-zinc-800">
            {isLoading && !data.length ? (
              renderLoading()
            ) : isError ? (
              renderError()
            ) : chartPoints.length === 0 ? (
              renderEmpty()
            ) : (
              <div className="space-y-6">
                {/* 5일 누적 순매수 요약 */}
                <div className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-3">
                  <div className="text-center">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      개인 (5일 누적)
                    </dt>
                    <dd
                      className={`mt-1 whitespace-nowrap text-xl font-bold ${trendClass(cumulative5Days.individual)}`}
                    >
                      {displayValue(cumulative5Days.individual)}
                    </dd>
                  </div>
                  <div className="text-center">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      외국인 (5일 누적)
                    </dt>
                    <dd
                      className={`mt-1 whitespace-nowrap text-xl font-bold ${trendClass(cumulative5Days.foreign)}`}
                    >
                      {displayValue(cumulative5Days.foreign)}
                    </dd>
                  </div>
                  <div className="text-center">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      기관 (5일 누적)
                    </dt>
                    <dd
                      className={`mt-1 whitespace-nowrap text-xl font-bold ${trendClass(cumulative5Days.institution)}`}
                    >
                      {displayValue(cumulative5Days.institution)}
                    </dd>
                  </div>
                </div>

                {/* 순매수 추이 차트 */}
                <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartPoints}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="flowIndividual"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={palette.individual}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor={palette.individual}
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient id="flowForeign" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={palette.foreign}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor={palette.foreign}
                      stopOpacity={0}
                    />
                  </linearGradient>
                  <linearGradient
                    id="flowInstitution"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={palette.institution}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor={palette.institution}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
                />
                <YAxis
                  tickFormatter={(value: number) =>
                    formatNumber(Number(value), "0")
                  }
                  tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => `${formatSignedNumber(Number(value))}주`}
                  wrapperClassName="!bg-transparent"
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg, rgba(255,255,255,0.95))",
                    border: "1px solid var(--tooltip-border, #e5e7eb)",
                    borderRadius: "12px",
                    color: "var(--tooltip-text, #1f2937)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  }}
                  labelStyle={{
                    color: "var(--tooltip-text, #1f2937)",
                    fontWeight: 600,
                  }}
                  itemStyle={{
                    color: "var(--tooltip-text, #1f2937)",
                  }}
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

          {/* 일별 데이터 테이블 (최근 5일) */}
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="px-3 py-2.5 text-left font-medium text-muted-foreground">날짜</th>
                  <th className="px-3 py-2.5 text-right font-medium text-orange-500 dark:text-orange-400">개인</th>
                  <th className="px-3 py-2.5 text-right font-medium text-blue-500 dark:text-blue-400">외국인</th>
                  <th className="px-3 py-2.5 text-right font-medium text-green-500 dark:text-green-400">기관</th>
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 5).map((item, idx) => {
                  const dateStr = item.date.length >= 8
                    ? `${item.date.slice(4, 6)}/${item.date.slice(6, 8)}`
                    : item.date;
                  return (
                    <tr
                      key={item.date}
                      className={`border-b border-border transition-colors hover:bg-muted/50 ${
                        idx === 0 ? "bg-amber-500/5 dark:bg-amber-500/10" : "bg-card"
                      }`}
                    >
                      <td className="px-3 py-2.5 font-medium text-foreground">
                        {dateStr}
                        {idx === 0 && (
                          <span className="ml-1.5 rounded bg-amber-500/20 px-1 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                            최근
                          </span>
                        )}
                      </td>
                      <td className={`px-3 py-2.5 text-right font-medium ${trendClass(item.individualNet)}`}>
                        {formatSignedNumber(item.individualNet)}
                      </td>
                      <td className={`px-3 py-2.5 text-right font-medium ${trendClass(item.foreignNet)}`}>
                        {formatSignedNumber(item.foreignNet)}
                      </td>
                      <td className={`px-3 py-2.5 text-right font-medium ${trendClass(item.institutionNet)}`}>
                        {formatSignedNumber(item.institutionNet)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 수급 인사이트 토글 버튼 */}
          <button
            onClick={() => setShowInsight((prev) => !prev)}
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all hover:bg-muted hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Lightbulb className="h-4 w-4 text-amber-500 transition-transform group-hover:scale-110" />
            <span>{showInsight ? "인사이트 접기" : "수급 인사이트 보기"}</span>
            {showInsight ? (
              <ChevronUp className="h-4 w-4 transition-transform" />
            ) : (
              <ChevronDown className="h-4 w-4 transition-transform" />
            )}
          </button>

          {/* 수급 인사이트 패널 (애니메이션) */}
          <div
            className={`grid transition-all duration-300 ease-in-out ${
              showInsight
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <InvestorInsightPanel
                cumulative5Days={cumulative5Days}
                latestDay={
                  data[0]
                    ? {
                        individualNet: data[0].individualNet,
                        foreignNet: data[0].foreignNet,
                        institutionNet: data[0].institutionNet,
                      }
                    : undefined
                }
              />
            </div>
          </div>

                {/* 업데이트 시간 및 새로고침 */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {updatedAt
                      ? `업데이트: ${new Date(updatedAt).toLocaleString("ko-KR")}`
                      : ""}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      refetch();
                    }}
                    disabled={isFetching}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
                    />
                    {isFetching ? "갱신 중..." : "새로고침"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
