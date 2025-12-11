"use client";

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCompareStore } from "@/store/useCompareStore";
import type { CompareStockItem } from "@/store/useCompareStore";
import type { Theme } from "@/data/themes";

type CompareThemeSelectorProps = {
  stocksByCode: Map<string, CompareStockItem>;
  isStockMapLoading?: boolean;
};

export function CompareThemeSelector({
  stocksByCode,
  isStockMapLoading = false,
}: CompareThemeSelectorProps) {
  const addMultipleStocksRaw = useCompareStore((state) => state.addMultipleStocks);
  const resetSelections = useCompareStore((state) => state.resetSelections);

  const { data: themes = [], isLoading } = useQuery<Theme[]>({
    queryKey: ["themes"],
    queryFn: async () => {
      const res = await fetch("/api/themes");
      if (!res.ok) throw new Error("Failed to fetch themes");
      return res.json();
    },
  });

  const stockMapReady = stocksByCode.size > 0;

  const handleThemeSelect = useCallback(
    (theme: Theme) => {
      if (!stockMapReady) {
        return;
      }

      const resolved: CompareStockItem[] = [];
      const seen = new Set<string>();
      for (const code of theme.stocks) {
        if (resolved.length >= 5) {
          break;
        }
        if (seen.has(code)) {
          continue;
        }
        const stock = stocksByCode.get(code);
        if (!stock) {
          continue;
        }
        resolved.push(stock);
        seen.add(code);
      }

      if (resolved.length === 0) {
        console.warn(`[CompareThemeSelector] No stock metadata for theme ${theme.name}`);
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

  if (isLoading) {
    return <div className="text-sm text-zinc-500">테마 로딩 중...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          테마별 빠른 비교
        </h3>
        <p className="text-xs text-zinc-500">
          {stockMapReady
            ? "테마를 선택하면 해당 종목들이 자동으로 추가됩니다"
            : isStockMapLoading
              ? "필수 종목 정보를 불러오는 중입니다..."
              : "종목 정보를 불러오지 못했습니다. 새로고침 후 다시 시도하세요."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {themes.map((theme) => (
          <Button
            key={theme.id}
            variant="outline"
            size="sm"
            onClick={() => handleThemeSelect(theme)}
            disabled={!stockMapReady || theme.stocks.length === 0}
            className="text-xs"
          >
            {theme.name} ({theme.stocks.length}개)
          </Button>
        ))}
      </div>
    </div>
  );
}
