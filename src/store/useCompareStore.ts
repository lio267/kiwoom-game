"use client";

import { create } from "zustand";
import { ComparePeriod } from "@/types";

export type CompareStockItem = {
  code: string;
  name: string;
  market: string;
};

/** 종목 추가 결과 타입 */
export type AddSelectionResult = {
  success: boolean;
  error?: "duplicate" | "max_reached";
  message?: string;
};

/** 다중 종목 추가 결과 타입 */
export type AddMultipleResult = {
  added: number;
  skipped: number;
  error?: "max_reached";
  message?: string;
};

interface CompareState {
  selections: CompareStockItem[];
  period: ComparePeriod;
  setPeriod: (period: ComparePeriod) => void;
  addSelection: (stock: CompareStockItem) => AddSelectionResult;
  addMultipleStocks: (stocks: CompareStockItem[]) => AddMultipleResult;
  removeSelection: (code: string) => void;
  reorderSelection: (fromCode: string, toCode: string) => void;
  resetSelections: () => void;
}

const MAX_SELECTION = 5;

export const useCompareStore = create<CompareState>((set, get) => ({
  selections: [],
  period: "1M",
  setPeriod: (period) => set({ period }),
  addSelection: (stock): AddSelectionResult => {
    const { selections } = get();
    if (selections.find((item) => item.code === stock.code)) {
      return {
        success: false,
        error: "duplicate",
        message: "이미 추가된 종목입니다.",
      };
    }
    if (selections.length >= MAX_SELECTION) {
      return {
        success: false,
        error: "max_reached",
        message: "최대 5개 종목까지 비교할 수 있습니다.",
      };
    }
    set({ selections: [...selections, stock] });
    return { success: true };
  },
  addMultipleStocks: (stocks): AddMultipleResult => {
    if (!stocks.length) {
      return { added: 0, skipped: 0 };
    }
    const state = get();
    const seen = new Set(state.selections.map((item) => item.code));
    const available = MAX_SELECTION - state.selections.length;

    if (available <= 0) {
      return {
        added: 0,
        skipped: stocks.length,
        error: "max_reached",
        message: "최대 5개 종목까지 비교할 수 있습니다.",
      };
    }

    const nextToAdd = stocks.filter((stock) => {
      if (seen.has(stock.code)) {
        return false;
      }
      seen.add(stock.code);
      return true;
    });

    if (nextToAdd.length === 0) {
      return { added: 0, skipped: stocks.length };
    }

    const toAdd = nextToAdd.slice(0, available);
    const merged = [...state.selections, ...toAdd];
    set({ selections: merged });

    return {
      added: toAdd.length,
      skipped: stocks.length - toAdd.length,
    };
  },
  removeSelection: (code) => {
    set((state) => ({
      selections: state.selections.filter((item) => item.code !== code),
    }));
  },
  reorderSelection: (fromCode, toCode) => {
    if (fromCode === toCode) {
      return;
    }
    set((state) => {
      const next = [...state.selections];
      const fromIndex = next.findIndex((item) => item.code === fromCode);
      const toIndex = next.findIndex((item) => item.code === toCode);
      if (fromIndex === -1 || toIndex === -1) {
        return state;
      }
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { selections: next };
    });
  },
  resetSelections: () => set({ selections: [] }),
}));
