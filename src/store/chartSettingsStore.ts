"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ChartTimeframe, ComparePeriod } from "@/types";

export type ChartIntervalPreset = "daily" | "weekly" | "monthly";
export type ChartStyleOption = "line" | "candle";

export interface ChartSettingsState {
  intervalPreset: ChartIntervalPreset;
  chartStyle: ChartStyleOption;
  showIndicators: boolean;
  // hydration 상태 추적
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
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

export const useChartSettings = create<ChartSettingsState>()(
  persist(
    (set) => ({
      intervalPreset: "daily",
      chartStyle: "line",
      showIndicators: true,
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      setIntervalPreset: (value) => set({ intervalPreset: value }),
      setChartStyle: (chartStyle) => set({ chartStyle }),
      toggleIndicators: () =>
        set((state) => ({ showIndicators: !state.showIndicators })),
    }),
    {
      name: "chart-settings",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        intervalPreset: state.intervalPreset,
        chartStyle: state.chartStyle,
        showIndicators: state.showIndicators,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
