"use client";

import { useMemo } from "react";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { useNewsSearch } from "@/hooks/useNewsSearch";
import { ThemeInsightPanel } from "@/components/themes/ThemeInsightPanel";
import { NewsSection } from "@/components/news";
import { SectionCard } from "@/components/common/SectionCard";
import type { NewsItem } from "@/lib/news";

const buildNewsQuery = (name?: string | null, code?: string | null) => {
  const set = new Set<string>();
  if (name?.trim()) {
    set.add(name.trim());
    const compact = name.replace(/\s+/g, "");
    if (compact !== name) {
      set.add(compact);
    }
  }
  if (code?.trim()) {
    set.add(code.trim());
  }
  return Array.from(set)
    .filter(Boolean)
    .join(" OR ");
};

export function StockInsightsSection() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const code = selectedStock?.code;
  const name = selectedStock?.name;

  const newsQuery = useMemo(
    () => buildNewsQuery(name, code),
    [name, code]
  );

  const {
    data: newsResults = [],
    isLoading: newsLoading,
    isError: isNewsError,
    error: newsError,
  } = useNewsSearch(newsQuery);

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
