"use client";

import { useMemo } from "react";
import { InsightCard } from "./InsightCard";
import { useInsightStore } from "@/store/insightStore";
import { EmptyState } from "@/components/ui/states";
import type { Insight, InsightFilters } from "@/types";

interface InsightCardListProps {
  /** 인사이트 목록 */
  insights: Insight[];
  /** 컴팩트 모드 */
  compact?: boolean;
  /** 최대 표시 개수 */
  limit?: number;
  /** 필터 적용 여부 */
  applyFilters?: boolean;
}

/**
 * 인사이트 필터링 함수
 */
function filterInsights(
  insights: Insight[],
  filters: InsightFilters,
  savedIds: string[]
): Insight[] {
  let result = [...insights];

  // 저장된 인사이트만 보기
  if (filters.savedOnly) {
    result = result.filter((insight) => savedIds.includes(insight.id));
  }

  // 기간 필터
  if (filters.period !== "all") {
    const now = new Date();
    let cutoffDate: Date;

    switch (filters.period) {
      case "today":
        cutoffDate = new Date(now.setHours(0, 0, 0, 0));
        break;
      case "1w":
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "1m":
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        cutoffDate = new Date(0);
    }

    result = result.filter(
      (insight) => new Date(insight.createdAt) >= cutoffDate
    );
  }

  // 타입 필터
  if (filters.type !== "all") {
    result = result.filter((insight) => insight.type === filters.type);
  }

  // 태그 필터
  if (filters.tag !== "all") {
    result = result.filter((insight) => insight.tags.includes(filters.tag));
  }

  // 정렬
  if (filters.sort === "latest") {
    result.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else {
    // 추천순: 중요도 > 동적 인사이트 > 최신순
    result.sort((a, b) => {
      const importanceOrder = { high: 3, normal: 2, low: 1 };
      const aScore =
        (importanceOrder[a.importance ?? "normal"] ?? 2) +
        (a.isDynamic ? 10 : 0);
      const bScore =
        (importanceOrder[b.importance ?? "normal"] ?? 2) +
        (b.isDynamic ? 10 : 0);

      if (aScore !== bScore) return bScore - aScore;
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }

  return result;
}

export function InsightCardList({
  insights,
  compact = false,
  limit,
  applyFilters = false,
}: InsightCardListProps) {
  const filters = useInsightStore((state) => state.filters);
  const savedIds = useInsightStore((state) => state.savedIds);

  // 필터링된 인사이트
  const filteredInsights = useMemo(() => {
    const result = applyFilters
      ? filterInsights(insights, filters, savedIds)
      : insights;

    return limit ? result.slice(0, limit) : result;
  }, [insights, filters, savedIds, applyFilters, limit]);

  const resetFilters = useInsightStore((state) => state.resetFilters);

  if (filteredInsights.length === 0) {
    // 저장된 인사이트만 필터링했는데 없는 경우
    if (applyFilters && filters.savedOnly) {
      return (
        <EmptyState
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
          }
          title="저장한 인사이트가 없습니다"
          description="마음에 드는 인사이트에 📌 버튼을 눌러 저장해 보세요. 나중에 다시 확인하기 좋습니다."
          action={{
            label: "전체 인사이트 보기",
            onClick: () => resetFilters(),
          }}
        />
      );
    }

    // 필터 적용 결과가 없는 경우
    if (applyFilters) {
      const hasActiveFilters =
        filters.period !== "all" ||
        filters.type !== "all" ||
        filters.tag !== "all";

      return (
        <EmptyState
          icon={
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
          }
          title="조건에 맞는 인사이트가 없습니다"
          description={hasActiveFilters
            ? "다른 필터 조건을 시도해 보세요."
            : "현재 표시할 인사이트가 없습니다."}
          action={hasActiveFilters ? {
            label: "필터 초기화",
            onClick: () => resetFilters(),
          } : undefined}
        />
      );
    }

    // 기본 빈 상태
    return (
      <EmptyState
        icon={
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
          </svg>
        }
        title="표시할 인사이트가 없습니다"
        description="새로운 AI 인사이트가 곧 생성될 예정입니다."
      />
    );
  }

  return (
    <div
      className={
        compact
          ? "grid gap-4 sm:grid-cols-1"
          : "flex flex-col gap-6"
      }
    >
      {filteredInsights.map((insight) => (
        <InsightCard key={insight.id} insight={insight} compact={compact} />
      ))}
    </div>
  );
}
