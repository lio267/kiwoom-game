"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { PerformanceInsight, InsightType } from "@/lib/compare/insights";
import { GroupedInsightsPanel } from "./GroupedInsightsPanel";

interface PerformanceInsightsPanelProps {
  insights: PerformanceInsight[];
  periodLabel: string;
  /** 초기 데이터 로딩 중일 때만 true (백그라운드 새로고침은 false) */
  isLoading: boolean;
  /** 종목이 2개 이상 선택되었는지 */
  hasEnoughStocks: boolean;
  /** 종목별 그룹핑 뷰 사용 여부 (기본: false) */
  showGrouped?: boolean;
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

// 인사이트 타입별 배경색 (토스 스타일 - 미묘한 색상)
const INSIGHT_COLORS: Record<InsightType, string> = {
  return: "bg-emerald-50/80 dark:bg-emerald-950/30",
  volatility: "bg-amber-50/80 dark:bg-amber-950/30",
  momentum: "bg-blue-50/80 dark:bg-blue-950/30",
  correlation: "bg-slate-50/80 dark:bg-zinc-900/50",
  relative: "bg-sky-50/80 dark:bg-sky-950/30",
  misc: "bg-zinc-50/80 dark:bg-zinc-900/50",
};

/**
 * 개별 인사이트 카드 컴포넌트
 * key는 반드시 안정적인 insight.id를 사용
 */
const InsightCard = memo(function InsightCard({
  insight,
}: {
  insight: PerformanceInsight;
}) {
  return (
    <div
      className={cn("rounded-xl px-4 py-3", INSIGHT_COLORS[insight.type])}
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-sm">{INSIGHT_ICONS[insight.type]}</span>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {insight.title}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {insight.explanation}
          </p>
          <div className="mt-2 flex items-start gap-1.5 text-xs">
            <span className="shrink-0 font-semibold text-indigo-600 dark:text-indigo-400">
              활용 팁
            </span>
            <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
              {insight.howToUse}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

/**
 * 수익률 비교 인사이트 패널 - 순수 프레젠테이션 컴포넌트
 *
 * - 내부에서 useState/useEffect를 사용하지 않음
 * - 외부에서 전달받은 props만으로 렌더링
 * - generatePerformanceInsights 호출도 이 컴포넌트 안에서 하지 않음
 */
export const PerformanceInsightsPanel = memo(function PerformanceInsightsPanel({
  insights,
  periodLabel,
  isLoading,
  hasEnoughStocks,
  showGrouped = false,
}: PerformanceInsightsPanelProps) {
  // 그룹핑 뷰 사용 시 GroupedInsightsPanel로 위임
  if (showGrouped) {
    return (
      <GroupedInsightsPanel
        insights={insights}
        periodLabel={periodLabel}
        isLoading={isLoading}
        hasEnoughStocks={hasEnoughStocks}
      />
    );
  }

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

  // 초기 로딩 상태 (Skeleton만 렌더링, 내부 state 없음)
  if (isLoading) {
    return (
      <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-4 w-4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-4 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800"
            />
          ))}
        </div>
      </div>
    );
  }

  // 인사이트가 없는 경우
  if (!insights.length) {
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

  // 인사이트 표시
  return (
    <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* 헤더 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">💡</span>
          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            인사이트
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {periodLabel} 기준
          </span>
        </div>
        <span className="text-xs text-zinc-400 dark:text-zinc-400">
          {insights.length}개 발견
        </span>
      </div>

      {/* 인사이트 카드 목록 - key는 안정적인 insight.id 사용 */}
      <div className="space-y-3">
        {insights.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </div>

      {/* 면책 조항 */}
      <div className="mt-4 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <p className="text-[10px] leading-relaxed text-zinc-400 dark:text-zinc-400">
          * 위 인사이트는 과거 수익률 데이터를 기반으로 자동 생성된 참고 정보입니다.
          투자 권유나 매매 추천이 아니며, 실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
        </p>
      </div>
    </div>
  );
});
