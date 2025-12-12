"use client";

import { useMemo } from "react";
import { InsightCard } from "./InsightCard";
import { useInsightStore } from "@/store/insightStore";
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

  if (filteredInsights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-5xl">📭</span>
        <p className="mt-4 text-base text-slate-500">
          {applyFilters && filters.savedOnly
            ? "저장한 인사이트가 없습니다."
            : "표시할 인사이트가 없습니다."}
        </p>
        {applyFilters && filters.savedOnly && (
          <p className="mt-2 text-sm text-slate-400">
            마음에 드는 인사이트에 📌 버튼을 눌러 저장해 보세요.
          </p>
        )}
      </div>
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
