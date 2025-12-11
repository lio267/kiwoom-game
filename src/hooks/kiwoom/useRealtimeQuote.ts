"use client";

import { useEffect, useRef, useCallback } from "react";
import { DEFAULT_STOCK_CODE } from "@/lib/constants/kiwoom";
import { useStockStore } from "@/store/useStockStore";

const POLLING_INTERVAL = 5_000; // 5초마다 폴링

export function useRealtimeQuote(_code: string | null) {
  const code = _code ?? DEFAULT_STOCK_CODE;
  const setConnectionStatus = useStockStore(
    (state) => state.setConnectionStatus
  );
  const updateRealtime = useStockStore((state) => state.updateRealtime);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  const fetchQuote = useCallback(async () => {
    if (!code || !isMountedRef.current) return;

    try {
      const response = await fetch(`/api/kiwoom/quote/${code}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();

      if (isMountedRef.current && data) {
        updateRealtime({
          price: data.price,
          volume: data.volume,
          time: data.time || new Date().toLocaleTimeString("ko-KR"),
        });
        setConnectionStatus("connected");
      }
    } catch (error) {
      console.error("[useRealtimeQuote] polling failed", error);
      if (isMountedRef.current) {
        setConnectionStatus("disconnected");
      }
    }
  }, [code, updateRealtime, setConnectionStatus]);

  useEffect(() => {
    isMountedRef.current = true;

    if (!code) {
      return;
    }

    setConnectionStatus("connecting");

    // 즉시 첫 번째 요청
    fetchQuote();

    // 폴링 시작
    intervalRef.current = setInterval(fetchQuote, POLLING_INTERVAL);

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setConnectionStatus("disconnected");
    };
  }, [code, fetchQuote, setConnectionStatus]);

  return {
    price: useStockStore((state) => state.realtimePrice),
    volume: useStockStore((state) => state.realtimeVolume),
    time: useStockStore((state) => state.realtimeTime),
  };
}
