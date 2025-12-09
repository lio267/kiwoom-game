"use client";

import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useThemeInsightStore } from "@/store/themeInsightStore";
import { useSymbolMapStore } from "@/lib/symbol";
import { mergeThemeItems, type Theme, type ThemeStockInfo } from "@/lib/theme";
import { fetchQuotesBatch } from "@/lib/quote";
import { ThemeChips } from "./ThemeChips";
import { ThemeSummaryBar } from "./ThemeSummaryBar";
import { ThemeAddStockDialog } from "./ThemeAddStockDialog";
import { ThemeStockList } from "./ThemeStockList";

type ThemeResponse = {
  id: string;
  name: string;
  stocks: string[];
};

/**
 * 테마 인사이트 통합 섹션
 *
 * 기능:
 * - 테마 선택 (칩 UI)
 * - 추천 종목 + 커스텀 종목 병합 표시
 * - 종목 추가/삭제
 * - TTL 기반 캐싱
 * - 모바일 카드 뷰 지원
 */
export function ThemeInsightSection() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Zustand store
  const {
    themes,
    themesLoading,
    selectedThemeId,
    initialized,
    initialize,
    setThemes,
    setThemesLoading,
    selectTheme,
    setThemeCache,
    customCodesByTheme,
    addCustomStock,
    removeCustomStock,
  } = useThemeInsightStore();

  // Symbol Map Store (종목명 매핑용)
  const { symbolMap, loadSymbolMap } = useSymbolMapStore();

  // 초기화 (localStorage 로드 + symbolMap 로드)
  useEffect(() => {
    initialize();
    loadSymbolMap();
  }, [initialize, loadSymbolMap]);

  // 반응형 감지
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // 테마 목록 로드
  const { data: themesData, isLoading: isLoadingThemes } = useQuery<Theme[]>({
    queryKey: ["themes"],
    queryFn: async () => {
      const res = await fetch("/api/themes");
      if (!res.ok) throw new Error("Failed to fetch themes");
      return res.json();
    },
    staleTime: 1000 * 60 * 10, // 10분 캐시
  });

  // 테마 데이터 스토어에 저장
  useEffect(() => {
    setThemesLoading(isLoadingThemes);
    if (themesData) {
      setThemes(themesData);
      // 선택된 테마가 없으면 첫 번째 테마 선택
      if (!selectedThemeId && themesData.length > 0) {
        selectTheme(themesData[0].id);
      }
    }
  }, [themesData, isLoadingThemes, selectedThemeId, setThemes, setThemesLoading, selectTheme]);

  // 선택된 테마 정보
  const selectedTheme = useMemo(
    () => themes.find((t) => t.id === selectedThemeId),
    [themes, selectedThemeId]
  );

  // 선택된 테마의 종목 데이터 로드
  const {
    data: themeDetailData,
    isLoading: isLoadingThemeDetail,
    refetch: refetchThemeDetail,
  } = useQuery<ThemeResponse>({
    queryKey: ["theme", selectedThemeId],
    queryFn: async () => {
      const res = await fetch(`/api/themes/${selectedThemeId}`);
      if (!res.ok) throw new Error("Failed to fetch theme");
      return res.json();
    },
    enabled: !!selectedThemeId,
    staleTime: 1000 * 60 * 5, // 5분
  });

  // 현재 테마의 커스텀 종목 코드
  const customCodes = selectedThemeId ? (customCodesByTheme[selectedThemeId] ?? []) : [];

  // 종목 코드 목록 (추천 + 커스텀)
  const allStockCodes = useMemo(() => {
    const recommendedCodes = themeDetailData?.stocks ?? [];
    return [...new Set([...recommendedCodes, ...customCodes])];
  }, [themeDetailData?.stocks, customCodes]);

  // AbortController ref (테마 전환 시 이전 요청 취소)
  const abortControllerRef = useRef<AbortController | null>(null);

  // 각 종목의 시세 정보 로드 (개선된 배치 로딩)
  const stockQueries = useQuery({
    queryKey: ["theme-stocks-info", selectedThemeId, allStockCodes.join(",")],
    queryFn: async ({ signal }) => {
      if (allStockCodes.length === 0) return new Map<string, ThemeStockInfo>();

      // 이전 요청 취소
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      // React Query signal과 우리의 controller 병합
      const combinedSignal = abortControllerRef.current.signal;
      signal?.addEventListener("abort", () => {
        abortControllerRef.current?.abort();
      });

      // 배치 로딩 실행 (순차 실행, 타임아웃 8초, 2회 재시도, 요청 간 200ms 딜레이)
      const results = await fetchQuotesBatch(allStockCodes, {
        timeout: 8000,
        retries: 2,
        retryDelay: 1000,
        requestDelay: 200,
        signal: combinedSignal,
      });

      // 결과를 ThemeStockInfo 맵으로 변환
      const stockInfoMap = new Map<string, ThemeStockInfo>();
      const currentSymbolMap = useSymbolMapStore.getState().symbolMap;

      results.forEach((result, code) => {
        if (result.status === "success" && result.data) {
          const quoteData = result.data;
          // 종목명: API 응답 > symbolMap > code 순서로 fallback
          let name = quoteData.name;
          if (name === code) {
            const symbolInfo = currentSymbolMap.get(code);
            if (symbolInfo?.name && symbolInfo.name !== code) {
              name = symbolInfo.name;
            }
          }

          stockInfoMap.set(code, {
            code,
            name,
            price: quoteData.price,
            change: quoteData.change,
            changeRate: quoteData.changeRate,
            volume: quoteData.volume,
          });
        } else {
          // 실패/타임아웃/취소된 종목은 symbolMap에서 이름만 조회
          const symbolInfo = currentSymbolMap.get(code);
          const name = symbolInfo?.name && symbolInfo.name !== code ? symbolInfo.name : code;

          stockInfoMap.set(code, {
            code,
            name,
            price: 0,
            change: 0,
            changeRate: 0,
            volume: 0,
          });
        }
      });

      return stockInfoMap;
    },
    enabled: allStockCodes.length > 0 && !!selectedThemeId,
    staleTime: 1000 * 60, // 1분
    // 429 에러 등에서 자동 재시도
    retry: (failureCount, error) => {
      // 취소된 경우 재시도 안함
      if ((error as Error)?.name === "AbortError") {
        return false;
      }
      return failureCount < 1;
    },
  });

  // 캐시 업데이트
  useEffect(() => {
    if (selectedThemeId && stockQueries.data && themeDetailData?.stocks) {
      setThemeCache(selectedThemeId, themeDetailData.stocks, stockQueries.data);
    }
  }, [selectedThemeId, stockQueries.data, themeDetailData?.stocks, setThemeCache]);

  // 병합된 테마 아이템
  const mergedItems = useMemo(() => {
    if (!selectedThemeId) return [];

    const recommendedCodes = themeDetailData?.stocks ?? [];
    const stockInfoMap = stockQueries.data ?? new Map<string, ThemeStockInfo>();

    // stockInfoMap에서 recommended와 custom 정보 추출
    const recommended: ThemeStockInfo[] = recommendedCodes
      .map((code) => stockInfoMap.get(code))
      .filter((info): info is ThemeStockInfo => !!info);

    const customInfo: ThemeStockInfo[] = customCodes
      .map((code) => stockInfoMap.get(code))
      .filter((info): info is ThemeStockInfo => !!info);

    return mergeThemeItems({
      recommended,
      recommendedCodes,
      customInfo,
      customCodes,
      symbolMap, // 종목명 보완용
    });
  }, [selectedThemeId, themeDetailData?.stocks, customCodes, stockQueries.data, symbolMap]);

  // 로딩 상태
  const isLoading = isLoadingThemes || isLoadingThemeDetail || stockQueries.isLoading;

  // 테마 선택 핸들러
  const handleSelectTheme = useCallback(
    (themeId: string) => {
      selectTheme(themeId);
    },
    [selectTheme]
  );

  // 종목 추가 핸들러
  const handleAddStock = useCallback(
    (stockCode: string, _stockName: string) => {
      if (!selectedThemeId) return;
      addCustomStock(selectedThemeId, stockCode);
      // queryKey가 allStockCodes에 의존하므로 자동으로 refetch됨
    },
    [selectedThemeId, addCustomStock]
  );

  // 종목 삭제 핸들러
  const handleRemoveStock = useCallback(
    (stockCode: string) => {
      if (!selectedThemeId) return;
      removeCustomStock(selectedThemeId, stockCode);
    },
    [selectedThemeId, removeCustomStock]
  );

  // 새로고침 핸들러
  const handleRefresh = useCallback(async () => {
    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    await refetchThemeDetail();
    await stockQueries.refetch();
  }, [refetchThemeDetail, stockQueries]);

  // 기존 종목 코드 목록 (다이얼로그에서 중복 체크용)
  const existingCodes = useMemo(() => {
    return mergedItems.map((item) => item.code);
  }, [mergedItems]);

  if (!initialized) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-full rounded-lg bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-64 w-full rounded-xl bg-zinc-200 dark:bg-zinc-700" />
      </div>
    );
  }

  return (
    <section className="w-full space-y-4">
      {/* 테마 칩 선택 */}
      <ThemeChips
        themes={themes}
        selectedThemeId={selectedThemeId}
        onSelect={handleSelectTheme}
        isLoading={themesLoading}
      />

      {/* 선택된 테마가 있을 때 */}
      {selectedTheme && (
        <>
          {/* 요약 바 */}
          <ThemeSummaryBar
            themeName={selectedTheme.name}
            items={mergedItems}
            isLoading={isLoading}
            onAddStock={() => setIsAddDialogOpen(true)}
            onRefresh={handleRefresh}
          />

          {/* 종목 목록 */}
          <ThemeStockList
            items={mergedItems}
            isLoading={isLoading}
            onRemoveCustom={handleRemoveStock}
            useCardView={isMobile}
          />

          {/* 종목 추가 다이얼로그 */}
          <ThemeAddStockDialog
            isOpen={isAddDialogOpen}
            onClose={() => setIsAddDialogOpen(false)}
            onAddStock={handleAddStock}
            themeName={selectedTheme.name}
            existingCodes={existingCodes}
          />
        </>
      )}

      {/* 테마가 없을 때 */}
      {!themesLoading && themes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-zinc-500">사용 가능한 테마가 없습니다.</p>
        </div>
      )}
    </section>
  );
}
