"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { CompareSearchPanel } from "@/components/compare/CompareSearchPanel";
import { CompareChartSection } from "@/components/compare/CompareChartSection";
import { CompareMetricsTable } from "@/components/compare/CompareMetricsTable";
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
  const hasEnoughSelection = codes.length >= 2;
  const {
    stocks,
    pendingCodes,
    loadingStatuses,
    isInitialLoading,
    isRefreshing: isBackgroundRefreshing,
  } = useCompareStockQueries(codes, period);
  useEffect(() => {
    setPeriod(intervalToComparePeriod[intervalPreset]);
  }, [intervalPreset, setPeriod]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:py-12 lg:py-16">
      <PageHeader
        eyebrow="COMPARE"
        title="종목 비교 분석"
        subtitle="실제 Kiwoom 데이터를 기반으로 종목을 검색하고 선택해 비교 흐름을 완성했습니다."
        actions={
          <Button asChild variant="outline" size="lg">
            <Link href="/settings">설정으로 이동</Link>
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
    </main>
  );
}
