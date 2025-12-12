"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/common/SectionCard";
import { InsightCardList } from "./InsightCardList";
import { useInsightsGenerator } from "@/hooks/useInsightsGenerator";
import type { CompareStockItem } from "@/store/useCompareStore";

interface ComparePageInsightsSectionProps {
  /** 비교 중인 종목 목록 */
  compareStocks: CompareStockItem[];
}

export function ComparePageInsightsSection({
  compareStocks,
}: ComparePageInsightsSectionProps) {
  const { getInsightsByStockCodes, myRelatedInsights } = useInsightsGenerator({
    compareStocks,
  });

  // 비교 중인 종목들과 관련된 인사이트
  const codes = compareStocks.map((s) => s.code);
  const relatedInsights = getInsightsByStockCodes(codes);

  // 표시할 인사이트 (관련 인사이트 우선, 없으면 MY 관련)
  const displayInsights =
    relatedInsights.length > 0
      ? relatedInsights.slice(0, 3)
      : myRelatedInsights.slice(0, 2);

  // 비교 종목이 없거나 인사이트가 없으면 숨김
  if (compareStocks.length === 0 || displayInsights.length === 0) {
    return null;
  }

  return (
    <SectionCard
      title="이 종목들과 관련된 인사이트"
      description="현재 비교 중인 종목들에 대한 AI 분석과 시장 동향입니다."
      titleSpacing="tight"
      action={
        <Button asChild variant="ghost" size="sm" className="text-xs">
          <Link href="/insights">더 보기 →</Link>
        </Button>
      }
    >
      <InsightCardList insights={displayInsights} compact />
    </SectionCard>
  );
}
