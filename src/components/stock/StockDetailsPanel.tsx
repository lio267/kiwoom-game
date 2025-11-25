"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { formatDateLabel, formatNumber } from "@/lib/utils";

const priceClass = (change?: number | null) => {
  if (!change) {
    return "text-zinc-900 dark:text-zinc-50";
  }
  if (change > 0) {
    return "text-red-500";
  }
  if (change < 0) {
    return "text-sky-500";
  }
  return "text-zinc-900 dark:text-zinc-50";
};

const formatPriceValue = (value?: number | null) => {
  if (value === null || value === undefined) {
    return "-";
  }
  return formatNumber(Math.abs(value));
};

export function StockDetailsPanel() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const price = useSelectedStockStore((state) => state.price);
  const previousClose = useSelectedStockStore((state) => state.previousClose);
  const change = useSelectedStockStore((state) => state.change);
  const changeRate = useSelectedStockStore((state) => state.changeRate);
  const volume = useSelectedStockStore((state) => state.volume);
  const priceUpdatedAt = useSelectedStockStore((state) => state.priceUpdatedAt);
  const isFetchingPrice = useSelectedStockStore((state) => state.isFetchingPrice);

  if (!selectedStock) {
    return (
      <Card className="h-full">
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

  const changeText =
    change !== null && change !== undefined
      ? `${change > 0 ? "+" : ""}${formatNumber(change)}`
      : "-";
  const changeRateText =
    changeRate !== null && changeRate !== undefined
      ? `${changeRate > 0 ? "+" : ""}${changeRate.toFixed(2)}%`
      : "-";
  const pending = isFetchingPrice;

  return (
    <Card className="h-full">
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
        <div>
          <p className="text-sm text-zinc-500">현재가</p>
          <p className={`text-3xl font-semibold ${priceClass(change)}`}>
            {formatPriceValue(price)}
          </p>
          <p className="text-sm text-zinc-500">
            전일 {formatPriceValue(previousClose)} · 변동 {changeText} ({changeRateText})
          </p>
          {pending && (
            <p className="text-xs text-zinc-400">실시간 데이터를 불러오는 중...</p>
          )}
          {priceUpdatedAt && (
            <p className="text-xs text-zinc-400">
              업데이트: {new Date(priceUpdatedAt).toLocaleTimeString("ko-KR")}
            </p>
          )}
        </div>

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
            <dd className="font-medium">{formatNumber(volume)}</dd>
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
