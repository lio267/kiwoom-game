"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCompareStore } from "@/store/useCompareStore";
import type { CompareStockItem } from "@/store/useCompareStore";
import { useMyStocksStore } from "@/store/myStocksStore";
import type { Theme } from "@/data/themes";
import { MY_THEME_ID } from "@/data/themes";
import { cn } from "@/lib/utils";

type CompareThemeSelectorProps = {
  stocksByCode: Map<string, CompareStockItem>;
  isStockMapLoading?: boolean;
};

export function CompareThemeSelector({
  stocksByCode,
  isStockMapLoading = false,
}: CompareThemeSelectorProps) {
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);

  const addSelectionRaw = useCompareStore((state) => state.addSelection);
  const addMultipleStocksRaw = useCompareStore((state) => state.addMultipleStocks);
  const removeSelection = useCompareStore((state) => state.removeSelection);
  const resetSelections = useCompareStore((state) => state.resetSelections);
  const selections = useCompareStore((state) => state.selections);

  // MY 종목 store
  const {
    myStocks,
    initialized: myInitialized,
    initialize: initializeMyStocks,
  } = useMyStocksStore();

  // MY 종목 store 초기화
  useEffect(() => {
    initializeMyStocks();
  }, [initializeMyStocks]);

  const { data: themes = [], isLoading } = useQuery<Theme[]>({
    queryKey: ["themes"],
    queryFn: async () => {
      const res = await fetch("/api/themes");
      if (!res.ok) throw new Error("Failed to fetch themes");
      return res.json();
    },
  });

  const stockMapReady = stocksByCode.size > 0;

  // 선택된 종목 코드 Set (중복 확인용)
  const selectedCodes = new Set(selections.map((s) => s.code));

  // MY 테마 선택 핸들러
  const handleMyThemeSelect = useCallback(() => {
    setSelectedThemeId((prev) => (prev === MY_THEME_ID ? null : MY_THEME_ID));
  }, []);

  // 일반 테마 선택 핸들러
  const handleThemeSelect = useCallback(
    (theme: Theme) => {
      // 이미 선택된 테마면 닫기
      if (selectedThemeId === theme.id) {
        setSelectedThemeId(null);
        return;
      }

      setSelectedThemeId(theme.id);
    },
    [selectedThemeId]
  );

  // 테마 종목 전체 추가 핸들러
  const handleAddAllFromTheme = useCallback(
    (theme: Theme) => {
      if (!stockMapReady) return;

      const resolved: CompareStockItem[] = [];
      const seen = new Set<string>();
      for (const code of theme.stocks) {
        if (resolved.length >= 5) break;
        if (seen.has(code)) continue;
        const stock = stocksByCode.get(code);
        if (!stock) continue;
        resolved.push(stock);
        seen.add(code);
      }

      if (resolved.length === 0) {
        toast.error("해당 테마의 종목 정보를 찾을 수 없습니다.");
        return;
      }

      resetSelections();
      const result = addMultipleStocksRaw(resolved);

      if (result.added > 0) {
        toast.success(`${theme.name} 테마의 ${result.added}개 종목이 추가되었습니다.`);
      }
      if (result.message) {
        toast.warning(result.message);
      }
    },
    [stockMapReady, stocksByCode, resetSelections, addMultipleStocksRaw]
  );

  // MY 종목 전체 추가 핸들러
  const handleAddAllMyStocks = useCallback(() => {
    if (myStocks.length === 0) {
      toast.error("MY 종목이 없습니다.");
      return;
    }

    const resolved: CompareStockItem[] = myStocks.slice(0, 5).map((s) => ({
      code: s.code,
      name: s.name,
      market: stocksByCode.get(s.code)?.market ?? "UNKNOWN",
    }));

    resetSelections();
    const result = addMultipleStocksRaw(resolved);

    if (result.added > 0) {
      toast.success(`MY 종목 ${result.added}개가 추가되었습니다.`);
    }
    if (result.message) {
      toast.warning(result.message);
    }
  }, [myStocks, stocksByCode, resetSelections, addMultipleStocksRaw]);

  // 단일 종목 추가 핸들러
  const handleAddSingleStock = useCallback(
    (stock: CompareStockItem) => {
      const result = addSelectionRaw(stock);
      if (!result.success && result.message) {
        toast.error(result.message);
      } else if (result.success) {
        toast.success(`${stock.name}이(가) 비교 목록에 추가되었습니다.`);
      }
    },
    [addSelectionRaw]
  );

  // 비교 목록(pill)에서 제거 핸들러
  const handleRemoveFromComparison = useCallback(
    (code: string, name: string) => {
      removeSelection(code);
      toast.success(`${name}이(가) 비교 목록에서 제거되었습니다.`);
    },
    [removeSelection]
  );

  // 선택된 테마의 종목 목록
  const selectedThemeStocks = selectedThemeId
    ? selectedThemeId === MY_THEME_ID
      ? myStocks.map((s) => ({
          code: s.code,
          name: s.name,
          market: stocksByCode.get(s.code)?.market ?? "UNKNOWN",
        }))
      : (themes.find((t) => t.id === selectedThemeId)?.stocks ?? [])
          .map((code) => stocksByCode.get(code))
          .filter((s): s is CompareStockItem => !!s)
    : [];

  if (isLoading) {
    return <div className="text-sm text-zinc-500">테마 로딩 중...</div>;
  }

  const isMyThemeSelected = selectedThemeId === MY_THEME_ID;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          테마별 빠른 비교
        </h3>
        <p className="text-xs text-zinc-500">
          {stockMapReady
            ? "테마를 선택하면 해당 종목들이 표시됩니다"
            : isStockMapLoading
              ? "필수 종목 정보를 불러오는 중입니다..."
              : "종목 정보를 불러오지 못했습니다. 새로고침 후 다시 시도하세요."}
        </p>
      </div>

      {/* 테마 버튼 목록 */}
      <div className="flex flex-wrap gap-2">
        {/* MY 테마 버튼 */}
        <Button
          variant={isMyThemeSelected ? "primary" : "outline"}
          size="sm"
          onClick={handleMyThemeSelect}
          disabled={!myInitialized}
          className={cn(
            "text-xs",
            isMyThemeSelected && "bg-amber-500 hover:bg-amber-600 text-white"
          )}
        >
          <span className="mr-1">⭐</span>
          MY ({myStocks.length}개)
        </Button>

        {/* 일반 테마 버튼 (MY 테마 제외 - 위에서 별도로 렌더링) */}
        {themes
          .filter((theme) => theme.id !== MY_THEME_ID)
          .map((theme) => (
            <Button
              key={theme.id}
              variant={selectedThemeId === theme.id ? "primary" : "outline"}
              size="sm"
              onClick={() => handleThemeSelect(theme)}
              disabled={!stockMapReady || theme.stocks.length === 0}
              className="text-xs"
            >
              {theme.name} ({theme.stocks.length}개)
            </Button>
          ))}
      </div>

      {/* 선택된 테마의 종목 목록 */}
      {selectedThemeId && (
        <div className="rounded-2xl border border-zinc-200/80 bg-white/60 p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40">
          {/* MY 테마 빈 상태 */}
          {isMyThemeSelected && myStocks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                <span className="text-2xl">⭐</span>
              </div>
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                아직 MY 종목이 없습니다
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                종목 조회 페이지에서 &apos;내 종목&apos;으로 추가해 보세요.
              </p>
              <Link
                href="/stocks"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                종목 조회로 이동
              </Link>
            </div>
          )}

          {/* 종목 목록 */}
          {selectedThemeStocks.length > 0 && (
            <>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {isMyThemeSelected ? "MY 종목" : themes.find((t) => t.id === selectedThemeId)?.name}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {selectedThemeStocks.length}개
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={isMyThemeSelected ? handleAddAllMyStocks : () => {
                      const theme = themes.find((t) => t.id === selectedThemeId);
                      if (theme) handleAddAllFromTheme(theme);
                    }}
                    className="text-xs"
                  >
                    전체 추가 (최대 5개)
                  </Button>
                  {selections.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        resetSelections();
                        toast.success("비교 목록이 초기화되었습니다.");
                      }}
                      className="text-xs text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                    >
                      초기화
                    </Button>
                  )}
                </div>
              </div>

              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {selectedThemeStocks.map((stock, index) => {
                  const isAlreadySelected = selectedCodes.has(stock.code);
                  return (
                    <li key={stock.code}>
                      <div
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-3 py-2.5 transition",
                          isAlreadySelected
                            ? "border-indigo-200 bg-indigo-50/50 dark:border-indigo-800 dark:bg-indigo-900/20"
                            : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:border-zinc-600"
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {/* MY 테마일 때 순서 번호 표시 */}
                          {isMyThemeSelected && (
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                              {index + 1}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                              {stock.name}
                            </p>
                            <p className="text-xs text-zinc-500">{stock.code}</p>
                          </div>
                        </div>
                        <div className="ml-2 flex shrink-0 items-center gap-1">
                          {/* 비교에 추가 버튼 (이미 추가된 경우 비활성화) */}
                          {!isAlreadySelected && (
                            <button
                              type="button"
                              onClick={() => handleAddSingleStock(stock)}
                              className="rounded-full p-1.5 text-zinc-400 transition hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-900/40 dark:hover:text-indigo-400"
                              aria-label="비교에 추가"
                            >
                              <svg
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 4v16m8-8H4"
                                />
                              </svg>
                            </button>
                          )}
                          {/* 비교 목록에 있는 경우: 체크 표시 + 제거 버튼 */}
                          {isAlreadySelected && (
                            <>
                              <span className="rounded-full p-1.5 text-indigo-500">
                                <svg
                                  className="h-5 w-5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFromComparison(stock.code, stock.name)}
                                className="rounded-full p-1.5 text-zinc-400 transition hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/40 dark:hover:text-red-400"
                                aria-label="비교에서 제거"
                              >
                                <svg
                                  className="h-5 w-5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
