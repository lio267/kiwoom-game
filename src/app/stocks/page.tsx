"use client";

import Link from "next/link";
import { StockSearchPanel } from "@/components/search/StockSearchPanel";
import { StockDetailsPanel } from "@/components/stock/StockDetailsPanel";
import { StockChartPanel } from "@/components/stock/StockChartPanel";
import { StockInsightsSection } from "@/components/stock/insights/StockInsightsSection";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

export default function StocksPage() {
  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-transparent to-white dark:from-zinc-950 dark:to-zinc-950" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:py-10 lg:py-12">
        <PageHeader
          eyebrow="실시간 종목 조회"
          title="종목 분석"
          subtitle="코스피/코스닥 전 종목의 실시간 시세와 차트를 확인하세요. 키움증권 공식 API 기반 데이터를 제공합니다."
          gradient="indigo"
          actions={
            <Button asChild variant="outline" className="gap-2">
              <Link href="/compare">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                종목 비교
              </Link>
            </Button>
          }
        />
        <StockSearchPanel />
        <div className="grid gap-6 lg:grid-cols-[0.9fr,1.1fr]">
          <StockDetailsPanel />
          <StockChartPanel />
        </div>
        <StockInsightsSection />
      </div>
    </div>
  );
}
