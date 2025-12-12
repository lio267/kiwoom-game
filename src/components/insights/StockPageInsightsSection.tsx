"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/common/SectionCard";
import { InsightCardList } from "./InsightCardList";
import { useInsightsGenerator } from "@/hooks/useInsightsGenerator";

interface StockPageInsightsSectionProps {
  /** 현재 선택된 종목 */
  selectedStock?: { code: string; name: string } | null;
}

export function StockPageInsightsSection({
  selectedStock,
}: StockPageInsightsSectionProps) {
  const { myRelatedInsights, getInsightsByStockCodes } = useInsightsGenerator({
    selectedStock,
  });

  // 선택된 종목 관련 인사이트
  const selectedStockInsights = selectedStock
    ? getInsightsByStockCodes([selectedStock.code])
    : [];

  // 표시할 인사이트 (MY 관련 + 선택 종목 관련, 최대 2개)
  const displayInsights = [
    ...selectedStockInsights.slice(0, 1),
    ...myRelatedInsights.filter(
      (i) => !selectedStockInsights.find((s) => s.id === i.id)
    ).slice(0, 1),
  ].slice(0, 2);

  // 인사이트가 없으면 기본 MY 인사이트만 표시
  if (displayInsights.length === 0 && myRelatedInsights.length > 0) {
    displayInsights.push(...myRelatedInsights.slice(0, 2));
  }

  // 표시할 인사이트가 없으면 섹션 숨김
  if (displayInsights.length === 0) {
    return null;
  }

  return (
    <SectionCard
      title="오늘의 AI 인사이트"
      description="MY 종목과 시장 데이터를 바탕으로 자동 생성된 인사이트입니다."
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
