"use client";

import { StockSearchPanel } from "@/components/search/StockSearchPanel";
import { StockDetailsPanel } from "@/components/stock/StockDetailsPanel";
import { StockChartPanel } from "@/components/stock/StockChartPanel";
import { SelectedStockEffects } from "@/components/stock/SelectedStockEffects";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
      <SelectedStockEffects />
      <StockSearchPanel />
      <div className="grid gap-6 lg:grid-cols-[1fr,1.2fr]">
        <StockDetailsPanel />
        <StockChartPanel />
      </div>
    </main>
  );
}
