"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";

const PRICE_REFRESH_INTERVAL = 15_000;

export function SelectedStockEffects() {
  const { selectedStock, fetchRealTimePrice } = useSelectedStockStore(
    (state) => ({
      selectedStock: state.selectedStock,
      fetchRealTimePrice: state.fetchRealTimePrice,
    })
  );
  const selectedCode = selectedStock?.code;
  const lastCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selectedCode) {
      return;
    }
    let cancelled = false;

    const run = () => {
      fetchRealTimePrice(selectedCode).catch((error) => {
        if (cancelled) {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : "실시간 가격을 불러오지 못했습니다.";
        toast.error(message);
      });
    };

    if (lastCodeRef.current !== selectedCode) {
      lastCodeRef.current = selectedCode;
      run();
    }

    const id = setInterval(run, PRICE_REFRESH_INTERVAL);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [selectedCode, fetchRealTimePrice]);

  return null;
}
