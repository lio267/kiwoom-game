"use client";

import { useState, useMemo } from "react";
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
  CheckSquare,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  generatePortfolioInsight,
  PORTFOLIO_INSIGHT_DISCLAIMER,
  STOCK_ROLE_CONFIG,
  type StockMetricsInput,
  type PortfolioSignal,
  type StockRole,
} from "@/lib/insights/portfolio-insight-generator";

type PortfolioInsightCardProps = {
  stocks: StockMetricsInput[];
  className?: string;
};

/**
 * 신호별 스타일 (경고 느낌 최소화)
 */
const SIGNAL_STYLE: Record<
  PortfolioSignal,
  { emoji: string; bg: string; text: string; border: string }
> = {
  긍정: {
    emoji: "🟢",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-200 dark:border-emerald-800",
  },
  중립: {
    emoji: "🟡",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-800",
  },
  주의: {
    emoji: "🔶",
    bg: "bg-orange-50 dark:bg-orange-900/20",
    text: "text-orange-700 dark:text-orange-400",
    border: "border-orange-200 dark:border-orange-800",
  },
};

/**
 * 역할별 스타일
 */
const ROLE_STYLE: Record<StockRole, { bg: string; text: string; border: string }> = {
  수익형: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-200 dark:border-emerald-800",
  },
  성장기대: {
    bg: "bg-violet-50 dark:bg-violet-900/20",
    text: "text-violet-700 dark:text-violet-400",
    border: "border-violet-200 dark:border-violet-800",
  },
  균형형: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-200 dark:border-blue-800",
  },
  관찰필요: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-200 dark:border-amber-800",
  },
};

/**
 * MY 종목 한눈에 보기 카드 (초보자 친화적)
 */
export function PortfolioInsightCard({
  stocks,
  className,
}: PortfolioInsightCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const insight = useMemo(() => generatePortfolioInsight(stocks), [stocks]);

  if (!insight || stocks.length === 0) {
    return null;
  }

  const style = SIGNAL_STYLE[insight.signal];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
        className
      )}
    >
      {/* 상단 면책 배너 */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-800/50">
        <Info className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-[11px] text-slate-500 dark:text-zinc-500">
          참고용 분석 · 투자 권유 아님
        </span>
      </div>

      {/* 헤더 (항상 표시) */}
      <button
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50/50 dark:hover:bg-zinc-800/30"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-800 dark:text-zinc-100">
                비교 종목 한눈에 보기
              </h3>
              {/* 참고 신호 배지 */}
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                  style.bg,
                  style.text,
                  style.border
                )}
              >
                {style.emoji} 참고 신호: {insight.signal}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-zinc-400">
              {insight.stockCount}개 종목을 PER·PBR·ROE로 간단히 정리했어요
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isExpanded && (
            <span className="hidden text-xs text-slate-400 sm:inline dark:text-zinc-500">
              펼쳐서 보기
            </span>
          )}
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
              isExpanded
                ? "bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400"
                : "bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500"
            )}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </div>
      </button>

      {/* 펼쳐진 콘텐츠 */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-5 border-t border-slate-100 px-5 pb-5 pt-4 dark:border-zinc-800">
            {/* A. 종목별 한 줄 해석 가이드 */}
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
                <span className="text-base">📌</span>
                종목별 한 줄 해석
              </h4>
              <div className="space-y-3">
                {insight.stockGuides.map((guide) => {
                  const roleConfig = STOCK_ROLE_CONFIG[guide.role];
                  const roleStyle = ROLE_STYLE[guide.role];
                  return (
                    <div
                      key={guide.code}
                      className="rounded-xl border border-slate-100 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800/50"
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-800 dark:text-zinc-100">
                          {guide.name}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                            roleStyle.bg,
                            roleStyle.text,
                            roleStyle.border
                          )}
                        >
                          {roleConfig.emoji} {roleConfig.label}
                        </span>
                        {/* 지표 요약 뱃지 */}
                        <div className="flex gap-1.5 text-[10px] text-slate-400 dark:text-zinc-500">
                          {guide.metrics.per && <span>PER {guide.metrics.per}</span>}
                          {guide.metrics.pbr && <span>PBR {guide.metrics.pbr}</span>}
                          {guide.metrics.roe && <span>ROE {guide.metrics.roe}</span>}
                          {!guide.metrics.per && !guide.metrics.pbr && !guide.metrics.roe && (
                            <span>데이터 준비 중</span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                        {guide.interpretation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* B. 10초 요약 */}
            <section className="rounded-xl bg-slate-50 p-4 dark:bg-zinc-800/30">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
                <span className="text-base">📝</span>
                전체 요약
              </h4>
              <ul className="space-y-2">
                {insight.beginnerSummary.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-600 dark:text-zinc-400"
                  >
                    <span className="mt-1 text-slate-400">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* C. 왜 이런 신호가 나왔나요? */}
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
                <span className="text-base">💡</span>
                왜 이런 신호가 나왔나요?
              </h4>
              <ul className="space-y-2">
                {insight.beginnerReasons.map((reason, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-600 dark:text-zinc-400"
                  >
                    <span className="mt-1 text-slate-400">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* C. 다음에 같이 보면 좋은 것 */}
            <section>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
                <CheckSquare className="h-4 w-4 text-violet-500" />
                다음에 같이 보면 좋은 것
              </h4>
              <ul className="space-y-2">
                {insight.beginnerChecklist.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-zinc-400"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-[11px] font-medium text-slate-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                      {i + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* D. 용어 사전 */}
            <section className="rounded-xl bg-slate-50 p-4 dark:bg-zinc-800/50">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
                <BookOpen className="h-4 w-4 text-slate-500" />
                용어 사전
              </h4>
              <div className="grid gap-2 sm:grid-cols-3">
                {insight.glossary.map((item) => (
                  <div key={item.term} className="text-xs">
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">
                      {item.term}
                    </span>
                    <span className="text-slate-500 dark:text-zinc-500">
                      {" "}
                      — {item.definition}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 고급 분석 토글 */}
            <div className="border-t border-slate-100 pt-4 dark:border-zinc-800">
              <button
                onClick={() => setShowAdvanced((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:bg-zinc-800/50 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <span>자세히 보기 (고급)</span>
                <ChevronRight
                  className={cn(
                    "h-4 w-4 transition-transform",
                    showAdvanced && "rotate-90"
                  )}
                />
              </button>

              {/* 고급 분석 내용 */}
              <div
                className={cn(
                  "grid transition-all duration-200",
                  showAdvanced
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800">
                      <span className="font-semibold text-slate-600 dark:text-zinc-300">
                        PER
                      </span>
                      <p className="mt-1 text-slate-500 dark:text-zinc-400">
                        {insight.advancedAnalysis.perAnalysis}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800">
                      <span className="font-semibold text-slate-600 dark:text-zinc-300">
                        PBR
                      </span>
                      <p className="mt-1 text-slate-500 dark:text-zinc-400">
                        {insight.advancedAnalysis.pbrAnalysis}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800">
                      <span className="font-semibold text-slate-600 dark:text-zinc-300">
                        ROE
                      </span>
                      <p className="mt-1 text-slate-500 dark:text-zinc-400">
                        {insight.advancedAnalysis.roeAnalysis}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800">
                      <span className="font-semibold text-slate-600 dark:text-zinc-300">
                        업종
                      </span>
                      <p className="mt-1 text-slate-500 dark:text-zinc-400">
                        {insight.advancedAnalysis.sectorAnalysis}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* E. 면책 */}
            <div className="flex items-start gap-2 rounded-lg bg-slate-100 p-3 dark:bg-zinc-800">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-500">
                {PORTFOLIO_INSIGHT_DISCLAIMER}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
