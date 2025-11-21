"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { usePolling } from "@/hooks/usePolling";

const STOCK_POLL_INTERVAL = 30_000;

export function SelectedStockEffects() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const fetchRealTimePrice = useSelectedStockStore(
    (state) => state.fetchRealTimePrice
  );
  const selectedCode = selectedStock?.code;

  const pollPrice = useCallback(async () => {
    if (!selectedCode) {
      return;
    }
    try {
      await fetchRealTimePrice(selectedCode);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "실시간 가격을 불러오지 못했습니다.";
      toast.error(message);
    }
  }, [fetchRealTimePrice, selectedCode]);

  usePolling(pollPrice, STOCK_POLL_INTERVAL, {
    enabled: Boolean(selectedCode),
    immediate: true,
  });

  return null;
}
