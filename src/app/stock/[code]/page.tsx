"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StockHeader } from "@/components/StockHeader";
import { SimpleChartSection } from "@/components/chart/SimpleChartSection";
import { usePrice } from "@/hooks/kiwoom/usePrice";
import type { StockInfoItem, StockItem } from "@/types";
import { useStockStore } from "@/store/useStockStore";
import { useKiwoomToken } from "@/lib/kiwoom/token/client";
import { useHydrated } from "@/hooks/useHydrated";
import { AiCommentaryPanel } from "@/components/ai/AiCommentaryPanel";
import { SearchStockInput } from "@/components/SearchStockInput";
import { buildAiInsightsUrl } from "@/lib/utils";

// 기존 복잡한 차트 관련 import 제거:
// - UnifiedCandleChart: 캔들차트 (8050 에러 발생 가능)
// - TimeSelector: 분/일/주/월/년봉 선택 UI
// - ChartTimeframe: 타임프레임 타입

// 간략 차트 활성화 딜레이 (토큰 준비 후 3초)
const SIMPLE_CHART_DELAY_MS = 3_000;
const SNAPSHOT_TIMER_DELAY_MS = 60_000;

export default function StockDetailPage() {
  const router = useRouter();
  const { token, loading: tokenLoading } = useKiwoomToken();
  const hydrated = useHydrated();
  const queriesEnabled = Boolean(token) && !tokenLoading;
  const [chartEnabled, setChartEnabled] = useState(false);
  const [snapshotEnabled, setSnapshotEnabled] = useState(false);
  const params = useParams<{ code: string }>();
  const routeCode = params?.code ?? "";
  const stocks = useStockStore((state) => state.stocks);
  const setSelected = useStockStore((state) => state.setSelected);
  const code = useStockStore((state) => state.selectedCode);
  const name = useStockStore((state) => state.selectedName);
  // 기존 복잡한 차트 관련 상태 제거:
  // - timeframe, minuteScope, setTimeframe은 더 이상 사용하지 않음
  // - 간략 차트는 1개월 기간 고정

  useEffect(() => {
    if (!routeCode) {
      return;
    }
    if (code === routeCode) {
      return;
    }
    const found =
      stocks.find((item) => item.code === routeCode) ??
      ({
        code: routeCode,
        name: routeCode,
        market: "KRX",
      } as StockItem);
    setSelected(found);
  }, [routeCode, stocks, setSelected, code]);

  const activeCode = routeCode || code;

  useEffect(() => {
    if (!queriesEnabled) {
      return;
    }
    // 간략 차트 활성화 딜레이 (기존 10초 -> 3초로 단축)
    // 복잡한 차트 API 대신 /api/compare 사용으로 더 빠른 응답 기대
    const chartTimer = setTimeout(() => setChartEnabled(true), SIMPLE_CHART_DELAY_MS);
    const snapshotTimer = setTimeout(
      () => setSnapshotEnabled(true),
      SNAPSHOT_TIMER_DELAY_MS
    );
    return () => {
      clearTimeout(chartTimer);
      clearTimeout(snapshotTimer);
      setChartEnabled(false);
      setSnapshotEnabled(false);
    };
  }, [queriesEnabled, activeCode]);

  // usePrice: refetchInterval 비활성화 (수동 갱신만)
  const { data: snapshot } = usePrice({
    code: activeCode,
    enabled: snapshotEnabled,
    tokenReady: queriesEnabled,
    refetchInterval: false, // 자동 폴링 제거 (이전: 120_000)
  });

  const volume = useMemo(() => {
    return snapshot?.volume ?? 0;
  }, [snapshot]);

  const tokenPending = !hydrated || tokenLoading;
  const chartReady = chartEnabled && queriesEnabled;
  const handleSearchSelect = useCallback(
    (nextCode: string, stock: StockInfoItem) => {
      if (!nextCode) {
        return;
      }
      // AI 인사이트 페이지로 이동
      router.push(buildAiInsightsUrl({
        code: stock.code,
        name: stock.name,
        market: stock.marketName || stock.marketCode || "거래소",
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router]
  );

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
        <div className="w-full">
          <SearchStockInput
            onSelect={handleSearchSelect}
            placeholder="다른 종목을 검색하세요"
            className="w-full shadow-sm"
          />
        </div>
        <StockHeader
          code={activeCode}
          name={snapshot?.name ?? name}
          basePrice={snapshot?.currentPrice}
          previousClose={snapshot?.previousClose}
          volume={volume}
        />
        {/* 간략 차트 섹션 - 기존 봉차트/타임프레임 UI 제거됨 */}
        {/* 8050 에러를 유발하는 /api/chart/[symbol] 대신 /api/compare/[code] 사용 */}
        {tokenPending ? (
          <section className="rounded-2xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="flex h-[200px] items-center justify-center text-sm text-zinc-500">
              토큰을 준비 중입니다...
            </div>
          </section>
        ) : (
          <SimpleChartSection code={activeCode} enabled={chartReady} />
        )}
        <section>
          <AiCommentaryPanel code={activeCode} name={snapshot?.name ?? name} />
        </section>
      </main>
    </div>
  );
}
