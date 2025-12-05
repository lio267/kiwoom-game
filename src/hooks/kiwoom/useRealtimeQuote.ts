"use client";

import { useEffect } from "react";
import { DEFAULT_STOCK_CODE } from "@/lib/constants/kiwoom";
import { ensureKiwoomAccessToken } from "@/lib/kiwoom/token";
import { useStockStore } from "@/store/useStockStore";

export function useRealtimeQuote(_code: string | null) {
  const code = _code ?? DEFAULT_STOCK_CODE;
  const setConnectionStatus = useStockStore((state) => state.setConnectionStatus);
  const updateRealtime = useStockStore((state) => state.updateRealtime);

  useEffect(() => {
    let timeout: NodeJS.Timeout | null = null;
    if (!code) {
      return;
    }

    const bootstrap = async () => {
      try {
        await ensureKiwoomAccessToken();
        setConnectionStatus("connected");
        timeout = setInterval(() => {
          updateRealtime({
            price: Math.floor(Math.random() * 1000),
            volume: Math.floor(Math.random() * 10_000),
            time: new Date().toLocaleTimeString("ko-KR"),
          });
        }, 30_000);
      } catch (error) {
        setConnectionStatus("disconnected");
        console.error("[useRealtimeQuote] failed", error);
      }
    };

    bootstrap();
    return () => {
      if (timeout) {
        clearInterval(timeout);
      }
      setConnectionStatus("disconnected");
    };
  }, [code, setConnectionStatus, updateRealtime]);

  return {
    price: useStockStore((state) => state.realtimePrice),
    volume: useStockStore((state) => state.realtimeVolume),
    time: useStockStore((state) => state.realtimeTime),
  };
}
