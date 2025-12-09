"use client";
import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { formatDateLabel, formatNumber } from "@/lib/utils";
import { StockPriceSummary } from "./StockPriceSummary";
import { useStockSnapshot } from "@/hooks/useStockSnapshot";

export function StockDetailsPanel() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const snapshotQuery = useStockSnapshot(selectedStock?.code, {
    enabled: Boolean(selectedStock?.code),
  });
  const snapshot = snapshotQuery.data;
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedStock?.code) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [selectedStock?.code]);

  if (!selectedStock) {
    return (
      <Card id="stock-details-panel" className="h-full">
        <CardHeader>
          <CardTitle>종목 상세</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-500">
            왼쪽 검색창에서 종목을 선택하면 상세 정보가 표시됩니다.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      ref={cardRef}
      id="stock-details-panel"
      className="h-full"
    >
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-3">
          <CardTitle className="text-2xl">
            {selectedStock.name}
          </CardTitle>
          <Badge variant="outline">{selectedStock.marketName || "시장 미정"}</Badge>
        </div>
        <p className="text-sm text-zinc-500">{selectedStock.code}</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <StockPriceSummary snapshotQuery={snapshotQuery} />

        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-zinc-500">상장일</dt>
            <dd className="font-medium">{formatDateLabel(selectedStock.regDay)}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">상장주식수</dt>
            <dd className="font-medium">{formatNumber(selectedStock.listCount)}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">거래량</dt>
            <dd className="font-medium">
              {snapshot ? formatNumber(snapshot.volume) : "-"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">거래상태</dt>
            <dd className="font-medium">
              {selectedStock.state || selectedStock.orderWarning || "-"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
