"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeSelector } from "./ThemeSelector";
import { ThemeStockTable } from "./ThemeStockTable";

export function ThemeInsightPanel() {
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>("defense");

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>테마 인사이트</CardTitle>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          관심 있는 테마를 선택하여 관련 종목을 확인하세요.
        </p>
      </CardHeader>
      <CardContent className="w-full space-y-6">
        <ThemeSelector
          selectedThemeId={selectedThemeId}
          onSelectTheme={setSelectedThemeId}
        />
        {selectedThemeId && <ThemeStockTable themeId={selectedThemeId} />}
      </CardContent>
    </Card>
  );
}
