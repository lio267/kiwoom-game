"use client";

import { useStore } from "zustand";
import {
  selectedStockStore,
  type SelectedStockState,
} from "@/store/selectedStockStore";

export function useSelectedStockStore<T>(
  selector: (state: SelectedStockState) => T,
  equalityFn: (a: T, b: T) => boolean = Object.is
): T {
  return useStore(selectedStockStore, selector, equalityFn);
}
