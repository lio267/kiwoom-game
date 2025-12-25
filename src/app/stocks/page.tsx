"use client";

import Link from "next/link";
import { StockSearchPanel } from "@/components/search/StockSearchPanel";
import { StockDetailsPanel } from "@/components/stock/StockDetailsPanel";
import { SimpleChartSection } from "@/components/chart/SimpleChartSection";
import { StockInsightsSection } from "@/components/stock/insights/StockInsightsSection";
import { StockPageInsightsSection } from "@/components/insights";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";

export default function StocksPage() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 - CSS 변수 사용 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:py-10 lg:py-14">
        <PageHeader
          eyebrow="실시간 종목 조회"
          title="종목 분석"
          subtitle="코스피/코스닥 전 종목의 실시간 시세와 차트를 확인하세요. 키움증권 공식 API 기반 데이터를 제공합니다."
          gradient="indigo"
          actions={
            <div className="flex items-center gap-3">
              <Button asChild variant="outline" className="gap-2">
                <Link href="/ai-insights">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  AI 코멘터리
                </Link>
              </Button>
              <Button asChild variant="primary" className="gap-2 shadow-sm">
                <Link href="/compare">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  종목 비교
                </Link>
              </Button>
            </div>
          }
        />
        <StockSearchPanel />
        <div className="grid gap-8 lg:grid-cols-[0.9fr,1.1fr]">
          <StockDetailsPanel />
          {selectedStock?.code ? (
            <SimpleChartSection code={selectedStock.code} enabled />
          ) : (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                추세 차트
              </h2>
              <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">
                종목을 선택하면 차트가 표시됩니다
              </div>
            </div>
          )}
        </div>
        <StockInsightsSection />
        <StockPageInsightsSection
          selectedStock={selectedStock ? { code: selectedStock.code, name: selectedStock.name } : null}
        />
      </div>
    </div>
  );
}
