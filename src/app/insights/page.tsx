"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";
import { InsightCardList, InsightFilters } from "@/components/insights";
import { useInsightsGenerator } from "@/hooks/useInsightsGenerator";
import { useDynamicInsights } from "@/hooks/useDynamicInsights";
import { useInsightStore } from "@/store/insightStore";
import { useMyStocksStore } from "@/store/myStocksStore";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightsPage() {
  // 정적 + MY 기반 인사이트
  const { allInsights: staticInsights, myRelatedInsights } = useInsightsGenerator();

  // MY 종목 코드 가져오기
  const myStocks = useMyStocksStore((state) => state.myStocks);
  const initializeMyStocks = useMyStocksStore((state) => state.initialize);

  // 동적 API 인사이트
  const myCodes = useMemo(() => myStocks.map((s) => s.code), [myStocks]);
  const {
    insights: dynamicInsights,
    isLoading: isDynamicLoading,
    generatedAt,
    refresh
  } = useDynamicInsights({
    codes: myCodes.length > 0 ? myCodes : undefined,
    autoRefresh: true,
    refreshInterval: 300000, // 5분
  });

  const recentViewedIds = useInsightStore((state) => state.recentViewedIds);

  useEffect(() => {
    initializeMyStocks();
  }, [initializeMyStocks]);

  // 동적 + 정적 인사이트 결합 (중복 제거)
  const allInsights = useMemo(() => {
    const combined = [...dynamicInsights, ...staticInsights];
    // ID 기반 중복 제거
    const seen = new Set<string>();
    return combined.filter((insight) => {
      if (seen.has(insight.id)) return false;
      seen.add(insight.id);
      return true;
    });
  }, [dynamicInsights, staticInsights]);

  const recentInsights = recentViewedIds
    .map((id) => allInsights.find((i) => i.id === id))
    .filter(Boolean)
    .slice(0, 5);

  // 업데이트 시간 포맷
  const updateTimeLabel = useMemo(() => {
    if (!generatedAt) return null;
    const date = new Date(generatedAt);
    return date.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [generatedAt]);

  return (
    <div className="relative min-h-screen bg-background dark:bg-[#0F1115]">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:py-10 lg:py-14">
        <PageHeader
          eyebrow="실시간 데이터 기반"
          title="오늘의 인사이트"
          subtitle="MY 종목과 시장 데이터를 바탕으로 자동 생성된 인사이트를 확인해 보세요."
          gradient="violet"
          actions={
            <div className="flex items-center gap-3">
              {updateTimeLabel && (
                <span className="text-sm text-muted-foreground">
                  업데이트: {updateTimeLabel}
                </span>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => refresh()}
                disabled={isDynamicLoading}
                className="gap-1.5"
              >
                <RefreshCw className={`h-4 w-4 ${isDynamicLoading ? "animate-spin" : ""}`} />
                새로고침
              </Button>
              <Link
                href="/ai-insights"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                AI 코멘터리
              </Link>
            </div>
          }
        />

        <div className="flex flex-col gap-10 lg:flex-row lg:gap-8">
          <div className="flex-1 space-y-8">
            {/* 실시간 동적 인사이트 섹션 */}
            {dynamicInsights.length > 0 && (
              <SectionCard
                title="실시간 인사이트"
                description="방금 생성된 데이터 기반 인사이트입니다."
                titleSpacing="tight"
                featured
                icon={<span className="text-lg">⚡</span>}
                gradient="indigo"
              >
                {isDynamicLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-muted-foreground">인사이트 생성 중...</span>
                  </div>
                ) : (
                  <InsightCardList
                    insights={dynamicInsights}
                    limit={5}
                  />
                )}
              </SectionCard>
            )}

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
