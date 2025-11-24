"use client";

import { useMemo } from "react";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { useNewsSearch } from "@/hooks/useNewsSearch";
import { ThemeInsightPanel } from "@/components/themes/ThemeInsightPanel";
import { StockNewsPanel } from "./StockNewsPanel";
import { SectionCard } from "@/components/common/SectionCard";
import { useRealtimeSettings } from "@/store/realtimeSettingsStore";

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
  const refreshIntervalMs =
    useRealtimeSettings((state) => state.refreshIntervalSec) * 1000;
  const code = selectedStock?.code;
  const newsQuery = useMemo(
    () => buildNewsQuery(selectedStock?.name, code),
    [selectedStock?.name, code]
  );

  const {
    data: newsResults = [],
    isLoading: newsLoading,
    isError: isNewsError,
    error: newsError,
  } = useNewsSearch(newsQuery);

  // Convert NewsItem to StockNewsItem format
  const newsItems = useMemo(
    () =>
      newsResults.map((item) => ({
        id: String(item.id),
        title: item.title,
        summary: item.summary,
        source: item.source,
        publishedAt: item.publishedAt,
        category: item.category as "news" | "filing" | "report",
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
        {isNewsError ? (
          <SectionCard title="뉴스·공시" padding="md">
            <p className="py-4 text-sm text-red-500">
              뉴스를 불러오는 중 오류가 발생했습니다.{" "}
              {newsError instanceof Error ? newsError.message : ""}
            </p>
          </SectionCard>
        ) : (
          <StockNewsPanel items={newsItems} code={newsQuery} isLoading={newsLoading} />
        )}
      </div>
    </div>
  );
}
