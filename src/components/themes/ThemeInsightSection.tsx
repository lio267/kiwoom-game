"use client";

import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useThemeInsightStore } from "@/store/themeInsightStore";
import { useMyStocksStore } from "@/store/myStocksStore";
import { useStockSnapshotStore, type StockSnapshot } from "@/store/stockSnapshotStore";
import { useSymbolMapStore } from "@/lib/symbol";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { mergeThemeItems, type Theme, type ThemeStockInfo, type ThemeItem } from "@/lib/theme";
import { fetchQuotesBatch } from "@/lib/quote";
import { MY_THEME_ID } from "@/data/themes";
import { ThemeChips } from "./ThemeChips";
import { ThemeSummaryBar } from "./ThemeSummaryBar";
import { ThemeAddStockDialog } from "./ThemeAddStockDialog";
import { ThemeStockList } from "./ThemeStockList";
import { MyThemeEmptyState } from "./MyThemeEmptyState";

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
 * - MY 테마 전용 로직
 * - 종목 추가/삭제
 * - TTL 기반 캐싱
 * - 모바일 카드 뷰 지원
 */
export function ThemeInsightSection() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Zustand store (일반 테마)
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

  // MY 테마 전용 store
  const {
    myStocks,
    initialized: myInitialized,
    initialize: initializeMyStocks,
    addMyStock,
    removeMyStock,
    getMyStockCodes,
    moveMyStock,
  } = useMyStocksStore();

  // Symbol Map Store (종목명 매핑용)
  const { symbolMap, loadSymbolMap } = useSymbolMapStore();

  // 스냅샷 Store (장 마감 시 fallback용)
  const { saveSnapshots, getSnapshot, initialized: snapshotInitialized } = useStockSnapshotStore();

  // MY 테마 선택 여부
  const isMyTheme = selectedThemeId === MY_THEME_ID;

  // 초기화 (localStorage 로드 + symbolMap 로드)
  useEffect(() => {
    initialize();
    initializeMyStocks();
    loadSymbolMap();
  }, [initialize, initializeMyStocks, loadSymbolMap]);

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

  // 선택된 테마의 종목 데이터 로드 (MY 테마가 아닐 때만)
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
    enabled: !!selectedThemeId && !isMyTheme,
    staleTime: 1000 * 60 * 5, // 5분
  });

  // 현재 테마의 커스텀 종목 코드 (MY 테마는 별도 처리)
  // myStocks 배열을 직접 참조하여 의존성 명확화
  const customCodes = useMemo(() => {
    if (isMyTheme) {
      return myStocks.map((s) => s.code);
    }
    return selectedThemeId ? (customCodesByTheme[selectedThemeId] ?? []) : [];
  }, [isMyTheme, selectedThemeId, customCodesByTheme, myStocks]);

  // 종목 코드 목록 (추천 + 커스텀)
  const allStockCodes = useMemo(() => {
    if (isMyTheme) {
      return myStocks.map((s) => s.code);
    }
    const recommendedCodes = themeDetailData?.stocks ?? [];
    return [...new Set([...recommendedCodes, ...customCodes])];
  }, [isMyTheme, themeDetailData?.stocks, customCodes, myStocks]);

  // QueryKey 안정화: 순서가 바뀌어도 동일한 키 생성 (불필요한 재요청 방지)
  const sortedCodesKey = useMemo(
    () => [...allStockCodes].sort().join(","),
    [allStockCodes]
  );

  // AbortController ref (테마 전환 시 이전 요청 취소)
  const abortControllerRef = useRef<AbortController | null>(null);

  // 스냅샷 적용된 종목 정보 타입
  type StockInfoWithStale = ThemeStockInfo & { isStale?: boolean };

  // 각 종목의 시세 정보 로드 (개선된 배치 로딩)
  const stockQueries = useQuery<Map<string, StockInfoWithStale>>({
    queryKey: ["theme-stocks-info", selectedThemeId, sortedCodesKey],
    queryFn: async ({ signal }) => {
      if (allStockCodes.length === 0) return new Map<string, StockInfoWithStale>();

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
      const stockInfoMap = new Map<string, StockInfoWithStale>();
      const currentSymbolMap = useSymbolMapStore.getState().symbolMap;
      const snapshotStore = useStockSnapshotStore.getState();

      // 실패한 종목 로깅
      const failedCodes: string[] = [];
      // 성공한 스냅샷 수집 (일괄 저장용)
      const successSnapshots: StockSnapshot[] = [];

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

          // 스냅샷 조회 (필드별 fallback용)
          const snapshot = snapshotStore.getSnapshot(code);

          // 필드별 유효성 검사 및 fallback
          const price = quoteData.price > 0 ? quoteData.price : (snapshot?.price ?? 0);
          const change = quoteData.change !== 0 ? quoteData.change : (snapshot?.change ?? 0);
          const changeRate = quoteData.changeRate !== 0 ? quoteData.changeRate : (snapshot?.changeRate ?? 0);
          const volume = quoteData.volume > 0 ? quoteData.volume : (snapshot?.volume ?? 0);

          // 하나라도 스냅샷에서 가져왔으면 isStale
          const usedSnapshot =
            (quoteData.price === 0 && snapshot?.price) ||
            (quoteData.change === 0 && snapshot?.change) ||
            (quoteData.changeRate === 0 && snapshot?.changeRate) ||
            (quoteData.volume === 0 && snapshot?.volume);

          stockInfoMap.set(code, {
            code,
            name,
            price,
            change,
            changeRate,
            volume,
            isStale: !!usedSnapshot,
          });

          // 완전한 데이터일 때만 스냅샷 저장 (모든 필드가 유효)
          const isCompleteData = quoteData.price > 0 &&
            (quoteData.change !== 0 || quoteData.changeRate !== 0) &&
            quoteData.volume > 0;

          if (isCompleteData) {
            successSnapshots.push({
              code,
              name,
              price: quoteData.price,
              change: quoteData.change,
              changeRate: quoteData.changeRate,
              volume: quoteData.volume,
              updatedAt: Date.now(),
            });
          }
        } else {
          // 실패/타임아웃/취소된 종목 → 스냅샷 fallback 시도
          const symbolInfo = currentSymbolMap.get(code);
          const name = symbolInfo?.name && symbolInfo.name !== code ? symbolInfo.name : code;
          const snapshot = snapshotStore.getSnapshot(code);

          if (snapshot && snapshot.price > 0) {
            stockInfoMap.set(code, {
              code,
              name: snapshot.name || name,
              price: snapshot.price,
              change: snapshot.change,
              changeRate: snapshot.changeRate,
              volume: snapshot.volume,
              isStale: true, // 지연 데이터 표시
            });
          } else {
            stockInfoMap.set(code, {
              code,
              name,
              price: 0,
              change: 0,
              changeRate: 0,
              volume: 0,
              isStale: false,
            });
          }

          // 실패 로깅 (취소 제외)
          if (result.status !== "aborted") {
            failedCodes.push(`${code}(${result.status}: ${result.error})`);
          }
        }
      });

      // 성공한 스냅샷 일괄 저장
      if (successSnapshots.length > 0) {
        snapshotStore.saveSnapshots(successSnapshots);
      }

      // 실패한 종목이 있으면 콘솔에 출력
      if (failedCodes.length > 0) {
        console.warn(`[ThemeInsightSection] Failed to fetch quotes for: ${failedCodes.join(", ")}`);
      }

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

  // 캐시 업데이트 (MY 테마가 아닐 때만)
  useEffect(() => {
    if (selectedThemeId && !isMyTheme && stockQueries.data && themeDetailData?.stocks) {
      setThemeCache(selectedThemeId, themeDetailData.stocks, stockQueries.data);
    }
  }, [selectedThemeId, isMyTheme, stockQueries.data, themeDetailData?.stocks, setThemeCache]);

  // 병합된 테마 아이템
  const mergedItems = useMemo((): ThemeItem[] => {
    if (!selectedThemeId) return [];

    const stockInfoMap = stockQueries.data ?? new Map<string, StockInfoWithStale>();

    // MY 테마인 경우: 추천 종목 없이 모든 종목이 "내 종목"
    if (isMyTheme) {
      const myStockCodes = getMyStockCodes();
      return myStockCodes.map((code) => {
        const info = stockInfoMap.get(code);
        const myStockEntry = myStocks.find((s) => s.code === code);

        // 이름 우선순위: API 응답 > MY 저장 이름 > symbolMap > code
        let name = info?.name && info.name !== code ? info.name : myStockEntry?.name ?? code;
        if (name === code) {
          const symbolInfo = symbolMap.get(code);
          if (symbolInfo?.name && symbolInfo.name !== code) {
            name = symbolInfo.name;
          }
        }

        return {
          code,
          name,
          price: info?.price ?? 0,
          change: info?.change ?? 0,
          changeRate: info?.changeRate ?? 0,
          volume: info?.volume ?? 0,
          isRecommended: false, // MY 테마는 추천 종목 없음
          isCustom: true, // 모든 종목이 내 종목
          isStale: info?.isStale ?? false, // 지연 데이터 여부
        };
      });
    }

    // 일반 테마인 경우: 기존 로직 사용
    const recommendedCodes = themeDetailData?.stocks ?? [];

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
  }, [selectedThemeId, isMyTheme, themeDetailData?.stocks, customCodes, stockQueries.data, symbolMap, myStocks, getMyStockCodes]);

  // 로딩 상태
  const isLoading = isLoadingThemes || (!isMyTheme && isLoadingThemeDetail) || stockQueries.isLoading;

  // 테마 선택 핸들러
  const handleSelectTheme = useCallback(
    (themeId: string) => {
      selectTheme(themeId);
    },
    [selectTheme]
  );

  // 종목 추가 핸들러
  const handleAddStock = useCallback(
    (stockCode: string, stockName: string) => {
      if (!selectedThemeId) return;

      if (isMyTheme) {
        // MY 테마: myStocksStore에 추가
        addMyStock({ code: stockCode, name: stockName });
      } else {
        // 일반 테마: themeInsightStore에 추가
        addCustomStock(selectedThemeId, stockCode);
      }
      // queryKey가 allStockCodes에 의존하므로 자동으로 refetch됨
    },
    [selectedThemeId, isMyTheme, addMyStock, addCustomStock]
  );

  // 종목 삭제 핸들러
  const handleRemoveStock = useCallback(
    (stockCode: string) => {
      if (!selectedThemeId) return;

      if (isMyTheme) {
        // MY 테마: myStocksStore에서 삭제
        removeMyStock(stockCode);
      } else {
        // 일반 테마: themeInsightStore에서 삭제
        removeCustomStock(selectedThemeId, stockCode);
      }
    },
    [selectedThemeId, isMyTheme, removeMyStock, removeCustomStock]
  );

  // 새로고침 핸들러
  const handleRefresh = useCallback(async () => {
    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (!isMyTheme) {
      await refetchThemeDetail();
    }
    await stockQueries.refetch();
  }, [isMyTheme, refetchThemeDetail, stockQueries]);

  // MY 테마 순서 이동 핸들러 (fromIndex -> toIndex로 점프 이동)
  const handleMove = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (!isMyTheme) return;
      moveMyStock(fromIndex, toIndex);
    },
    [isMyTheme, moveMyStock]
  );

  // selectedStockStore의 setSelectedStock 함수 가져오기
  const setSelectedStock = useSelectedStockStore((state) => state.setSelectedStock);

  // 종목 선택 핸들러 (페이지 상단 차트/상세 패널에 반영)
  const handleSelectStock = useCallback((code: string, name: string) => {
    // selectedStockStore에 종목 설정
    setSelectedStock({
      code,
      name,
      marketName: "",
    });

    // 페이지 상단으로 부드럽게 스크롤
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [setSelectedStock]);

  // 기존 종목 코드 목록 (다이얼로그에서 중복 체크용)
  const existingCodes = useMemo(() => {
    if (isMyTheme) {
      return myStocks.map((s) => s.code);
    }
    return mergedItems.map((item) => item.code);
  }, [isMyTheme, mergedItems, myStocks]);

  if (!initialized || !myInitialized) {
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
            themeName={isMyTheme ? "MY 종목" : selectedTheme.name}
            items={mergedItems}
            isLoading={isLoading}
            onAddStock={() => setIsAddDialogOpen(true)}
            onRefresh={handleRefresh}
            isMyTheme={isMyTheme}
          />

          {/* MY 테마 빈 상태 */}
          {isMyTheme && mergedItems.length === 0 && !isLoading && (
            <MyThemeEmptyState onAddStock={() => setIsAddDialogOpen(true)} />
          )}

          {/* 종목 목록 (MY 테마는 종목이 있을 때만) */}
          {(!isMyTheme || mergedItems.length > 0) && (
            <ThemeStockList
              items={mergedItems}
              isLoading={isLoading}
              onRemoveCustom={handleRemoveStock}
              useCardView={isMobile}
              isMyTheme={isMyTheme}
              onMove={isMyTheme ? handleMove : undefined}
              onSelectStock={handleSelectStock}
              showDetailLink
            />
          )}

          {/* 종목 추가 다이얼로그 */}
          <ThemeAddStockDialog
            isOpen={isAddDialogOpen}
            onClose={() => setIsAddDialogOpen(false)}
            onAddStock={handleAddStock}
            themeName={isMyTheme ? "MY 종목" : selectedTheme.name}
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
