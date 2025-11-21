"use client";

import { create } from "zustand";
import type { ChartTimeframe } from "@/types/chart";
import type { ComparePeriod } from "@/types/compare";

export type ChartIntervalPreset = "daily" | "weekly" | "monthly";
export type ChartStyleOption = "line" | "candle";

export interface ChartSettingsState {
  intervalPreset: ChartIntervalPreset;
  chartStyle: ChartStyleOption;
  showIndicators: boolean;
  setIntervalPreset: (value: ChartIntervalPreset) => void;
  setChartStyle: (style: ChartStyleOption) => void;
  toggleIndicators: () => void;
}

export const intervalToTimeframe: Record<
  ChartIntervalPreset,
  ChartTimeframe
> = {
  daily: "DAY",
  weekly: "WEEK",
  monthly: "MONTH",
};

export const intervalToComparePeriod: Record<
  ChartIntervalPreset,
  ComparePeriod
> = {
  daily: "1M",
  weekly: "3M",
  monthly: "6M",
};

export const useChartSettings = create<ChartSettingsState>((set) => ({
  intervalPreset: "daily",
  chartStyle: "line",
  showIndicators: true,
  setIntervalPreset: (value) => set({ intervalPreset: value }),
  setChartStyle: (chartStyle) => set({ chartStyle }),
  toggleIndicators: () =>
    set((state) => ({ showIndicators: !state.showIndicators })),
}));
