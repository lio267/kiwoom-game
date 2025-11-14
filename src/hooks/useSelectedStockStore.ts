"use client";

import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector";
import {
  selectedStockStore,
  type SelectedStockState,
} from "@/store/selectedStockStore";

const subscribe = selectedStockStore.subscribe;
const getSnapshot = selectedStockStore.getState;

export function useSelectedStockStore<T>(
  selector: (state: SelectedStockState) => T,
  equalityFn: (a: T, b: T) => boolean = Object.is
): T {
  return useSyncExternalStoreWithSelector(
    subscribe,
    getSnapshot,
    getSnapshot,
    selector,
    equalityFn
  );
}
