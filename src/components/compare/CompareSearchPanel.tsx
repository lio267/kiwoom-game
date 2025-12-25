"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { useCompareStocks } from "@/hooks/useCompareStocks";
import { useCompareStore } from "@/store/useCompareStore";
import type { CompareStockItem } from "@/store/useCompareStore";
import { SectionCard } from "@/components/common/SectionCard";
import { StockSearchInput } from "@/components/common/StockSearchInput";
import { CompareThemeSelector } from "./CompareThemeSelector";
import type { StockInfoItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { useRecommendedStocks } from "@/hooks/useRecommendedStocks";

const MAX_RECOMMENDATIONS = 6;

export function CompareSearchPanel() {
  const [dragSource, setDragSource] = useState<string | null>(null);
  const { data: universe = [], isLoading: isUniverseLoading } = useCompareStocks();
  const selections = useCompareStore((state) => state.selections);
  const addSelectionRaw = useCompareStore((state) => state.addSelection);
  const removeSelection = useCompareStore((state) => state.removeSelection);
  const reorderSelection = useCompareStore((state) => state.reorderSelection);
  const resetSelections = useCompareStore((state) => state.resetSelections);

  // 종목 추가 시 결과에 따라 toast 표시
  const addSelection = useCallback(
    (stock: CompareStockItem) => {
      const result = addSelectionRaw(stock);
      if (!result.success && result.message) {
        toast.error(result.message);
      }
    },
    [addSelectionRaw]
  );
  const excludeCodes = useMemo(
    () => selections.map((item) => item.code),
    [selections]
  );
  const {
    data: recommendedStocks = [],
    isLoading: isRecommendedLoading,
  } = useRecommendedStocks({
    limit: MAX_RECOMMENDATIONS,
    exclude: excludeCodes,
  });

  const stocksByCode = useMemo(() => {
    const map = new Map<string, CompareStockItem>();
    universe.forEach((item) => {
      map.set(item.code, item);
    });
    return map;
  }, [universe]);

  const recommendations = useMemo(
    () =>
      recommendedStocks
        .filter(
          (item) => !selections.find((selected) => selected.code === item.code)
        )
        .slice(0, MAX_RECOMMENDATIONS),
    [recommendedStocks, selections]
  );

  const handleDragStart = (code: string) => setDragSource(code);
  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };
  const handleDrop = (targetCode: string) => {
    if (dragSource && dragSource !== targetCode) {
      reorderSelection(dragSource, targetCode);
    }
    setDragSource(null);
  };

  return (
    <SectionCard
      title="비교할 종목 선택"
      description="최대 5개까지 pill을 추가하고 순서를 드래그해서 재정렬하세요."
      titleSpacing="relaxed"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex-1 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <StockSearchInput
              onSelect={(stock: StockInfoItem) =>
                addSelection({
                  code: stock.code,
                  name: stock.name,
                  market: stock.marketName ?? stock.marketCode ?? "UNKNOWN",
                })
              }
              placeholder="종목명, 코드 또는 섹터로 검색"
              className="w-full sm:flex-1"
            />
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400 sm:w-48">
              <span>선택 수</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {selections.length}/5
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-base text-slate-700 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300">
            📌 pill을 길게 누른 뒤 위/아래로 드래그하면 차트·표 순서가 함께
            변경됩니다.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {selections.length === 0 && (
              <p className="text-base text-slate-500">
                비교할 종목을 추가하면 pill이 이곳에 쌓입니다.
              </p>
            )}
            {selections.map((item, index) => (
              <button
                key={item.code}
                type="button"
                draggable
                onDragStart={() => handleDragStart(item.code)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(item.code)}
                className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-all hover:shadow-md ${
                  dragSource === item.code
                    ? "border-[#3182F6] bg-blue-50 text-[#3182F6] dark:bg-blue-900/30 dark:text-blue-300"
                    : "border-slate-300 bg-slate-100 text-slate-700 hover:border-slate-400 hover:bg-slate-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-zinc-500"
                }`}
                aria-label={`${item.name} - 드래그하여 순서 변경`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500 dark:bg-zinc-700 dark:text-zinc-400">
                  {index + 1}
                </span>
                <span className="truncate">
                  {item.name} <span className="text-xs text-slate-400 dark:text-zinc-400">({item.code})</span>
                </span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeSelection(item.code);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      removeSelection(item.code);
                    }
                  }}
                  aria-label={`${item.name} 제거`}
                  className="ml-1 flex h-5 w-5 items-center justify-center rounded-full text-base text-slate-400 transition hover:bg-slate-300 hover:text-slate-700 dark:text-zinc-400 dark:hover:bg-zinc-600 dark:hover:text-zinc-300"
                >
                  ×
                </span>
              </button>
            ))}
            {/* 전체 삭제 버튼 */}
            {selections.length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  resetSelections();
                  toast.success("선택한 종목이 모두 삭제되었습니다.");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition-all hover:border-rose-300 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-400 dark:hover:border-rose-700"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                전체 삭제
              </button>
            )}
          </div>
        </div>

        <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800/60 dark:bg-[#0D1F12] lg:max-w-xs">
          <p className="text-base font-semibold text-emerald-800 dark:text-emerald-200">
            💡 비교 팁
          </p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-emerald-700 dark:text-emerald-300/90">
            <li className="flex gap-2">
              <span className="text-emerald-500 dark:text-emerald-400">•</span>
              <span>pill 순서는 차트/표 legend 순서에 그대로 연결됩니다.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 dark:text-emerald-400">•</span>
              <span>추천 종목은 선택이 해제되면 다시 목록에 표시됩니다.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-500 dark:text-emerald-400">•</span>
              <span>곧 실제 API 연동 시에도 동일한 컴포넌트 구조를 유지합니다.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <CompareThemeSelector
          stocksByCode={stocksByCode}
          isStockMapLoading={isUniverseLoading}
        />
      </div>

      <div className="mt-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-semibold text-slate-800 dark:text-white">
              추천 종목
            </p>
            <p className="text-base text-slate-600 dark:text-zinc-400 mt-1">
              현재 추천 종목은 실시간 거래량 상위 6개 기준으로 자동 선정됩니다.
            </p>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              키움 종목 리스트 중 아직 선택하지 않은 종목만 노출됩니다.
            </p>
          </div>
          <Badge variant="green" className="text-xs">
            Auto curated
          </Badge>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          {isRecommendedLoading && (
            <p className="py-6 text-center text-base text-slate-500">
              추천 종목을 불러오는 중입니다...
            </p>
          )}
          {!isRecommendedLoading && recommendations.length === 0 ? (
            <p className="py-6 text-center text-base text-slate-500">
              선택 가능한 추천 종목이 없습니다.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {recommendations.map((item) => (
                <li key={item.code}>
                  <button
                    type="button"
                    onClick={() =>
                      addSelection({
                        code: item.code,
                        name: item.name,
                        market: item.market,
                      })
                    }
                    className="flex w-full flex-col rounded-xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-slate-400 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-500"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-base font-semibold text-slate-800 dark:text-white">
                        {item.name}
                      </p>
                      <span className="text-sm font-mono text-slate-400">
                        {item.code}
                      </span>
                    </div>
                    <p className="mt-1 text-sm uppercase tracking-wide text-slate-500">
                      {item.market}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </SectionCard>
  );
}
