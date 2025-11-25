"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useCompareStore } from "@/store/useCompareStore";
import type { Theme } from "@/data/themes";

export function CompareThemeSelector() {
  const addSelection = useCompareStore((state) => state.addSelection);
  const resetSelections = useCompareStore((state) => state.resetSelections);

  const { data: themes = [], isLoading } = useQuery<Theme[]>({
    queryKey: ["themes"],
    queryFn: async () => {
      const res = await fetch("/api/themes");
      if (!res.ok) throw new Error("Failed to fetch themes");
      return res.json();
    },
  });

  const handleThemeSelect = async (theme: Theme) => {
    // Clear existing selections
    resetSelections();
    
    // Add all stocks from the theme (up to 5)
    const stocksToAdd = theme.stocks.slice(0, 5);
    for (const code of stocksToAdd) {
      addSelection({ 
        code, 
        name: code,
        market: "THEME"
      });
    }
  };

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
          테마를 선택하면 해당 종목들이 자동으로 추가됩니다
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {themes.map((theme) => (
          <Button
            key={theme.id}
            variant="outline"
            size="sm"
            onClick={() => handleThemeSelect(theme)}
            className="text-xs"
          >
            {theme.name} ({theme.stocks.length}개)
          </Button>
        ))}
      </div>
    </div>
  );
}
