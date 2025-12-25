"use client";

import { memo, useMemo } from "react";
import { cn } from "@/lib/utils";
import type {
  PerformanceInsight,
  InsightType,
  StockInsightGroup,
} from "@/lib/compare/insights";
import { getStockInsightGroups } from "@/lib/compare/insights";

interface GroupedInsightsPanelProps {
  insights: PerformanceInsight[];
  periodLabel: string;
  isLoading: boolean;
  hasEnoughStocks: boolean;
}

// 인사이트 타입별 아이콘 매핑
const INSIGHT_ICONS: Record<InsightType, string> = {
  return: "📈",
  volatility: "📊",
  momentum: "🚀",
  correlation: "🔗",
  relative: "⚖️",
  misc: "💡",
};

// 인사이트 타입별 배경색 (토스 스타일)
const INSIGHT_COLORS: Record<InsightType, string> = {
  return: "bg-emerald-50/80 dark:bg-emerald-950/30",
  volatility: "bg-amber-50/80 dark:bg-amber-950/30",
  momentum: "bg-blue-50/80 dark:bg-blue-950/30",
  correlation: "bg-slate-50/80 dark:bg-zinc-900/50",
  relative: "bg-sky-50/80 dark:bg-sky-950/30",
  misc: "bg-zinc-50/80 dark:bg-zinc-900/50",
};

/**
 * 개별 인사이트 카드 (간소화 버전)
 */
const InsightCard = memo(function InsightCard({
  insight,
}: {
  insight: PerformanceInsight;
}) {
  return (
    <div className={cn("rounded-lg px-3 py-2.5", INSIGHT_COLORS[insight.type])}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-xs">{INSIGHT_ICONS[insight.type]}</span>
        <div className="min-w-0 flex-1">
          <h5 className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {insight.title}
          </h5>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {insight.explanation}
          </p>
        </div>
      </div>
    </div>
  );
});

/**
 * 종목별 인사이트 그룹 카드
 */
const StockGroupCard = memo(function StockGroupCard({
  group,
}: {
  group: StockInsightGroup;
}) {
  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* 종목 헤더 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {group.name}
          </h4>
          <span className="text-xs text-zinc-400 dark:text-zinc-400">
            {group.code}
          </span>
        </div>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          {group.insights.length}개 인사이트
        </span>
      </div>

      {/* 요약 배지 */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {group.summary.split(", ").map((label, idx) => (
          <span
            key={idx}
            className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
          >
            {label}
          </span>
        ))}
      </div>

      {/* 인사이트 목록 */}
      <div className="space-y-2">
        {group.insights.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </div>
    </div>
  );
});

/**
 * 종목별로 그룹핑된 인사이트 패널
 */
export const GroupedInsightsPanel = memo(function GroupedInsightsPanel({
  insights,
  periodLabel,
  isLoading,
  hasEnoughStocks,
}: GroupedInsightsPanelProps) {
  // 인사이트를 종목별로 그룹핑
  const stockGroups = useMemo(
    () => getStockInsightGroups(insights),
    [insights]
  );

  // 종목이 2개 미만인 경우
  if (!hasEnoughStocks) {
    return (
      <div className="mt-4 rounded-2xl border border-dashed border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-lg">💡</span>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            인사이트를 보려면 최소 2개 이상의 종목을 선택해주세요.
          </p>
        </div>
      </div>
    );
  }

  // 초기 로딩 상태
  if (isLoading) {
    return (
      <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-4 w-4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800"
            />
          ))}
        </div>
      </div>
    );
  }

  // 인사이트가 없는 경우
  if (!insights.length || stockGroups.length === 0) {
    return (
      <div className="mt-4 rounded-2xl border border-dashed border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-lg">💡</span>
          <div>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              현재 선택된 종목과 기간에서 뚜렷한 패턴을 찾기 어렵습니다.
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              기간이나 종목 구성을 바꿔보면 새로운 인사이트가 나올 수 있어요.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 그룹핑된 인사이트 표시
  return (
    <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/30 p-5 dark:border-zinc-800 dark:bg-zinc-900/30">
      {/* 헤더 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">💡</span>
          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            종목별 인사이트
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {periodLabel} 기준
          </span>
        </div>
        <span className="text-xs text-zinc-400 dark:text-zinc-400">
          {stockGroups.length}개 종목 · {insights.length}개 인사이트
        </span>
      </div>

      {/* 종목별 그룹 카드 그리드 */}
      <div className="grid gap-4 md:grid-cols-2">
        {stockGroups.map((group) => (
          <StockGroupCard key={group.code} group={group} />
        ))}
      </div>

      {/* 면책 조항 */}
      <div className="mt-4 border-t border-zinc-200/60 pt-3 dark:border-zinc-800">
        <p className="text-[10px] leading-relaxed text-zinc-400 dark:text-zinc-400">
          * 위 인사이트는 과거 수익률 데이터를 기반으로 자동 생성된 참고 정보입니다.
          투자 권유나 매매 추천이 아니며, 실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
        </p>
      </div>
    </div>
  );
});
