"use client";

import { useStoreWithEqualityFn } from "zustand/traditional";
import {
  selectedStockStore,
  type SelectedStockState,
} from "@/store/selectedStockStore";

export function useSelectedStockStore<T>(
  selector: (state: SelectedStockState) => T,
  equalityFn: (a: T, b: T) => boolean = Object.is
): T {
  return useStoreWithEqualityFn(selectedStockStore, selector, equalityFn);
}
