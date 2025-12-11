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
      description="최소 2개, 최대 5개까지 pill을 추가하고 순서를 드래그해서 재정렬하세요."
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

          <div className="rounded-2xl bg-zinc-50/70 p-4 text-sm text-zinc-500 dark:bg-zinc-900/40 dark:text-zinc-400">
            📌 pill을 길게 누른 뒤 위/아래로 드래그하면 차트·표 순서가 함께
            변경됩니다.
          </div>

          <div className="flex flex-wrap gap-3">
            {selections.length === 0 && (
              <p className="text-sm text-zinc-500">
                비교할 종목을 추가하면 pill이 이곳에 쌓입니다.
              </p>
            )}
            {selections.map((item) => (
              <button
                key={item.code}
                type="button"
                draggable
                onDragStart={() => handleDragStart(item.code)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(item.code)}
                className="group inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-zinc-700 shadow-sm transition hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400"
              >
                <span className="truncate">
                  {item.name} <span className="text-xs text-zinc-400">({item.code})</span>
                </span>
                <span
                  onClick={() => removeSelection(item.code)}
                  aria-label={`${item.name} 제거`}
                  className="text-xs text-zinc-400 transition group-hover:text-zinc-900 dark:group-hover:text-white"
                >
                  ×
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="w-full rounded-2xl border border-dashed border-zinc-200/70 bg-white/60 p-5 text-sm text-zinc-500 shadow-inner dark:border-zinc-800/60 dark:bg-zinc-950/40 lg:max-w-xs">
          <p className="text-sm font-semibold text-zinc-900 dark:text-white">
            비교 팁
          </p>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed">
            <li>· pill 순서는 차트/표 legend 순서에 그대로 연결됩니다.</li>
            <li>· 추천 종목은 선택이 해제되면 다시 목록에 표시됩니다.</li>
            <li>· 곧 실제 API 연동 시에도 동일한 컴포넌트 구조를 유지합니다.</li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <CompareThemeSelector
          stocksByCode={stocksByCode}
          isStockMapLoading={isUniverseLoading}
        />
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              추천 종목
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              현재 추천 종목은 실시간 거래량 상위 6개 기준으로 자동 선정됩니다.
            </p>
            <p className="text-xs text-zinc-500">
              키움 종목 리스트 중 아직 선택하지 않은 종목만 노출됩니다.
            </p>
          </div>
          <Badge variant="outline" className="text-[11px]">
            Auto curated
          </Badge>
        </div>
        <div className="rounded-[26px] border border-dashed border-zinc-200/70 p-4 dark:border-zinc-800/70">
          {isRecommendedLoading && (
            <p className="py-4 text-center text-sm text-zinc-500">
              추천 종목을 불러오는 중입니다...
            </p>
          )}
          {!isRecommendedLoading && recommendations.length === 0 ? (
            <p className="py-4 text-center text-sm text-zinc-500">
              선택 가능한 추천 종목이 없습니다.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
                    className="flex w-full flex-col rounded-2xl border border-zinc-200 bg-white/80 px-4 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/80"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-base font-semibold text-zinc-900 dark:text-white">
                        {item.name}
                      </p>
                      <span className="text-xs font-mono text-zinc-400">
                        {item.code}
                      </span>
                    </div>
                    <p className="text-xs uppercase tracking-wide text-zinc-500">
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
