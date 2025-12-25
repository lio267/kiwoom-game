"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";
import { InsightCardList, InsightFilters } from "@/components/insights";
import { useInsightsGenerator } from "@/hooks/useInsightsGenerator";
import { useInsightStore } from "@/store/insightStore";
import { useMyStocksStore } from "@/store/myStocksStore";

export default function InsightsPage() {
  const { allInsights, myRelatedInsights } = useInsightsGenerator();
  const recentViewedIds = useInsightStore((state) => state.recentViewedIds);
  const initializeMyStocks = useMyStocksStore((state) => state.initialize);

  useEffect(() => {
    initializeMyStocks();
  }, [initializeMyStocks]);

  const recentInsights = recentViewedIds
    .map((id) => allInsights.find((i) => i.id === id))
    .filter(Boolean)
    .slice(0, 5);

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:py-10 lg:py-14">
        <PageHeader
          eyebrow="AI 인사이트 피드"
          title="오늘의 인사이트"
          subtitle="MY 종목과 시장 데이터를 바탕으로 자동 생성된 인사이트를 확인해 보세요."
          gradient="violet"
          actions={
            <Link
              href="/ai-insights"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              AI 코멘터리
            </Link>
          }
        />

        <div className="flex flex-col gap-10 lg:flex-row lg:gap-8">
          <div className="flex-1 space-y-8">
            {myRelatedInsights.length > 0 && (
              <SectionCard
                title="MY 종목 인사이트"
                description="내 종목과 관련된 최신 인사이트입니다."
                titleSpacing="tight"
                featured
                icon={<span className="text-lg">⭐</span>}
                gradient="amber"
              >
                <InsightCardList
                  insights={myRelatedInsights}
                  limit={3}
                />
              </SectionCard>
            )}

            <SectionCard
              title="전체 인사이트"
              description="테마별, 종목별 다양한 인사이트를 확인하세요."
              titleSpacing="tight"
            >
              <InsightCardList insights={allInsights} applyFilters />
            </SectionCard>
          </div>

          <aside className="w-full space-y-6 lg:sticky lg:top-24 lg:w-80 lg:self-start">
            <SectionCard title="필터" titleSpacing="tight" padding="md">
              <InsightFilters />
            </SectionCard>

            {recentInsights.length > 0 && (
              <SectionCard title="최근 본 인사이트" titleSpacing="tight" padding="md">
                <InsightCardList
                  insights={recentInsights as typeof allInsights}
                  compact
                  limit={5}
                />
              </SectionCard>
            )}

            <SectionCard title="이번 주 인기 TOP 5" titleSpacing="tight" padding="md">
              <InsightCardList
                insights={allInsights
                  .filter((i) => i.importance === "high" || !i.isDynamic)
                  .slice(0, 5)}
                compact
              />
            </SectionCard>
          </aside>
        </div>
      </main>
    </div>
  );
}
