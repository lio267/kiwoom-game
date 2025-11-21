"use client";

import Link from "next/link";
import { StockSearchPanel } from "@/components/search/StockSearchPanel";
import { StockDetailsPanel } from "@/components/stock/StockDetailsPanel";
import { StockChartPanel } from "@/components/stock/StockChartPanel";
import { SelectedStockEffects } from "@/components/stock/SelectedStockEffects";
import { StockInsightsSection } from "@/components/stock/insights/StockInsightsSection";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

export default function StocksPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:py-12 lg:py-16">
      <SelectedStockEffects />
      <PageHeader
        eyebrow="STOCKS"
        title="종목 조회"
        subtitle="Kiwoom API와 연동하여 검색부터 차트까지 실데이터를 자연스럽게 탐색할 수 있도록 구성했습니다."
        actions={
          <Button asChild variant="ghost" size="lg">
            <Link href="/compare">종목 비교 이동</Link>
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
  );
}
