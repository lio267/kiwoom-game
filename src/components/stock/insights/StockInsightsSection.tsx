"use client";

import { useMemo } from "react";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { useNewsSearch } from "@/hooks/useNewsSearch";
import { ThemeInsightPanel } from "@/components/themes/ThemeInsightPanel";
import { StockInvestorPanel } from "@/components/stock/insights/StockInvestorPanel";
import { NewsSection } from "@/components/news";
import { SectionCard } from "@/components/common/SectionCard";
import type { NewsItem } from "@/lib/news";

/**
 * 뉴스 검색 쿼리 생성 (종목명 중심)
 *
 * - 종목명이 있으면 종목명만 사용 (가장 정확한 검색)
 * - 종목명이 없으면 코드 사용 (fallback)
 *
 * 예: "두산에너빌리티"
 */
const buildNewsQuery = (name?: string | null, code?: string | null): string => {
  const trimmedName = name?.trim();
  const trimmedCode = code?.trim();

  // 종목명 우선, 없으면 코드 사용
  if (trimmedName) {
    return trimmedName;
  }
  return trimmedCode ?? "";
};

export function StockInsightsSection() {
  // 개별 selector로 분리하여 확실한 리렌더링 보장
  const code = useSelectedStockStore((state) => state.selectedStock?.code);
  const name = useSelectedStockStore((state) => state.selectedStock?.name);

  const newsQuery = useMemo(
    () => buildNewsQuery(name, code),
    [name, code]
  );

  const {
    data: newsResults = [],
    isLoading: newsLoading,
    isError: isNewsError,
    error: newsError,
  } = useNewsSearch(newsQuery, { stockName: name });

  // API 응답을 NewsItem 형태로 변환
  const newsItems: NewsItem[] = useMemo(
    () =>
      newsResults.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        source: item.source,
        publishedAt: item.publishedAt,
        category: item.category as "news" | "disclosure" | "report",
        url: item.url,
      })),
    [newsResults]
  );

  if (!code) {
    return (
      <SectionCard
        title="심화 분석 섹션"
        description="종목을 선택하면 수급, 재무제표, 뉴스 카드가 표시됩니다."
        padding="md"
      >
        <p className="py-4 text-sm text-zinc-500">
          왼쪽에서 종목을 검색·선택해주세요.
        </p>
      </SectionCard>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* 수급 분석 패널 */}
      <div className="lg:col-span-2">
        <StockInvestorPanel stockCode={code} />
      </div>
      <div className="lg:col-span-2">
        <ThemeInsightPanel />
      </div>
      <div className="lg:col-span-2">
        <NewsSection
          items={newsItems}
          isLoading={newsLoading}
          isError={isNewsError}
          errorMessage={
            newsError instanceof Error ? newsError.message : undefined
          }
          stockCode={code}
          stockName={name ?? undefined}
          showSummary={true}
          showKeywordFilter={true}
        />
      </div>
    </div>
  );
}
