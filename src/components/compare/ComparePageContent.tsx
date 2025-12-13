"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { CompareSearchPanel } from "@/components/compare/CompareSearchPanel";
import { CompareChartSection } from "@/components/compare/CompareChartSection";
import { CompareMetricsTable } from "@/components/compare/CompareMetricsTable";
import { ComparePageInsightsSection } from "@/components/insights";
import { PortfolioInsightCard } from "@/components/insights/PortfolioInsightCard";
import type { StockMetricsInput } from "@/lib/insights/portfolio-insight-generator";
import { useCompareStore } from "@/store/useCompareStore";
import { useCompareStockQueries } from "@/hooks/useCompareStockQueries";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  intervalToComparePeriod,
  useChartSettings,
} from "@/store/chartSettingsStore";

export function ComparePageContent() {
  const selections = useCompareStore((state) => state.selections);
  const period = useCompareStore((state) => state.period);
  const setPeriod = useCompareStore((state) => state.setPeriod);
  const intervalPreset = useChartSettings((state) => state.intervalPreset);
  const codes = useMemo(() => selections.map((item) => item.code), [selections]);
  const hasEnoughSelection = codes.length >= 1;
  const {
    stocks,
    pendingCodes,
    loadingStatuses,
    isInitialLoading,
    isRefreshing: isBackgroundRefreshing,
  } = useCompareStockQueries(codes, period);

  // MY 종목 인사이트용 데이터 변환
  const portfolioStocks: StockMetricsInput[] = useMemo(() => {
    return stocks.map((stock) => ({
      code: stock.code,
      name: stock.name,
      per: stock.metrics.per,
      pbr: stock.metrics.pbr,
      roe: stock.metrics.roe,
      sector: undefined, // 업종 정보는 추후 추가 가능
    }));
  }, [stocks]);

  useEffect(() => {
    setPeriod(intervalToComparePeriod[intervalPreset]);
  }, [intervalPreset, setPeriod]);

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-transparent to-white dark:from-zinc-950 dark:to-zinc-950" />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:py-10 lg:py-14">
        <PageHeader
          eyebrow="멀티 종목 비교"
          title="종목 비교"
          subtitle="여러 종목의 수익률과 핵심 지표를 한눈에 비교하세요. 정규화 차트로 직관적인 비교가 가능합니다."
          gradient="emerald"
          actions={
            <Button asChild variant="primary" className="gap-2 shadow-sm">
              <Link href="/stocks">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                종목 조회
              </Link>
            </Button>
          }
        />

        <CompareSearchPanel />

        <CompareChartSection
          stocks={stocks}
          isLoading={isInitialLoading}
          isRefreshing={isBackgroundRefreshing}
          hasEnoughSelection={hasEnoughSelection}
          pendingCodes={pendingCodes}
          loadingStatuses={loadingStatuses}
          period={period}
        />

        <CompareMetricsTable
          stocks={stocks}
          isLoading={isInitialLoading}
          isRefreshing={isBackgroundRefreshing}
          hasEnoughSelection={hasEnoughSelection}
          pendingCodes={pendingCodes}
          loadingStatuses={loadingStatuses}
        />

        {/* MY 종목 종합 인사이트 */}
        {portfolioStocks.length > 0 && !isInitialLoading && (
          <PortfolioInsightCard stocks={portfolioStocks} />
        )}

        {/* AI 인사이트 피드 섹션 */}
        <ComparePageInsightsSection compareStocks={selections} />
      </main>
    </div>
  );
}
