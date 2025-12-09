"use client";

import { create } from "zustand";
import { ComparePeriod } from "@/types";

export type CompareStockItem = {
  code: string;
  name: string;
  market: string;
};

interface CompareState {
  selections: CompareStockItem[];
  period: ComparePeriod;
  setPeriod: (period: ComparePeriod) => void;
  addSelection: (stock: CompareStockItem) => void;
  addMultipleStocks: (stocks: CompareStockItem[]) => void;
  removeSelection: (code: string) => void;
  reorderSelection: (fromCode: string, toCode: string) => void;
  resetSelections: () => void;
}

const MAX_SELECTION = 5;

export const useCompareStore = create<CompareState>((set, get) => ({
  selections: [],
  period: "1M",
  setPeriod: (period) => set({ period }),
  addSelection: (stock) => {
    const { selections } = get();
    if (selections.find((item) => item.code === stock.code)) {
      alert("이미 추가된 종목입니다.");
      return;
    }
    if (selections.length >= MAX_SELECTION) {
      alert("최대 5개 종목까지 비교할 수 있습니다.");
      return;
    }
    set({ selections: [...selections, stock] });
  },
  addMultipleStocks: (stocks) => {
    if (!stocks.length) {
      return;
    }
    set((state) => {
      const seen = new Set(state.selections.map((item) => item.code));
      const available = MAX_SELECTION - state.selections.length;
      if (available <= 0) {
        alert("최대 5개 종목까지 비교할 수 있습니다.");
        return state;
      }
      const nextToAdd = stocks.filter((stock) => {
        if (seen.has(stock.code)) {
          return false;
        }
        seen.add(stock.code);
        return true;
      });
      if (nextToAdd.length === 0) {
        return state;
      }
      const merged = [
        ...state.selections,
        ...nextToAdd.slice(0, available),
      ];
      return { selections: merged };
    });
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
