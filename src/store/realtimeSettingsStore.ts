"use client";

import { create } from "zustand";

type RealtimeSettingsState = {
  autoRefresh: boolean;
  refreshIntervalSec: number;
  verboseLogging: boolean;
  setAutoRefresh: (value: boolean) => void;
  setRefreshIntervalSec: (value: number) => void;
  setVerboseLogging: (value: boolean) => void;
};

const clampInterval = (value: number) =>
  Math.max(5, Math.min(120, Math.round(value)));

export const useRealtimeSettings = create<RealtimeSettingsState>((set) => ({
  autoRefresh: true,
  refreshIntervalSec: 15,
  verboseLogging: true,
  setAutoRefresh: (value) => set({ autoRefresh: value }),
  setRefreshIntervalSec: (value) =>
    set({ refreshIntervalSec: clampInterval(value) }),
  setVerboseLogging: (value) => set({ verboseLogging: value }),
}));
