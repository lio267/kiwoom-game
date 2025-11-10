"use client";

import { useEffect } from "react";
import { KIWOOM_WS_URL } from "@/lib/constants/kiwoom";
import { ensureKiwoomAccessToken } from "@/hooks/useKiwoomToken";
import { useStockStore } from "@/store/useStockStore";

type RealMessage = {
  trnm: string;
  data?: Array<{
    type: string;
    item: string;
    values: Record<string, string>;
  }>;
};

const parseNumber = (value?: string) => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[+,]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export function useRealtimeQuote(code: string | null) {
  const setConnectionStatus = useStockStore(
    (state) => state.setConnectionStatus
  );
  const updateRealtime = useStockStore((state) => state.updateRealtime);

  const price = useStockStore((state) => state.realtimePrice);
  const volume = useStockStore((state) => state.realtimeVolume);
  const time = useStockStore((state) => state.realtimeTime);

  useEffect(() => {
    if (!code || typeof window === "undefined") {
      return;
    }

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let isActive = true;

    const cleanup = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (ws) {
        ws.close();
        ws = null;
      }
    };

    const scheduleReconnect = () => {
      if (!isActive || reconnectTimer) {
        return;
      }
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, 5000);
    };

    const connect = async () => {
      try {
        setConnectionStatus("connecting");
        const token = await ensureKiwoomAccessToken();
        if (!isActive) {
          return;
        }

        ws = new WebSocket(KIWOOM_WS_URL);

        ws.onopen = () => {
          ws?.send(
            JSON.stringify({
              trnm: "LOGIN",
              token,
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data) as RealMessage;

            if (message.trnm === "PING") {
              ws?.send(event.data);
              return;
            }

            if (message.trnm === "LOGIN") {
              setConnectionStatus("connected");
              const payload = {
                trnm: "REG",
                grp_no: "1",
                refresh: "1",
                data: [
                  {
                    item: [code],
                    type: ["0B"],
                  },
                ],
              };
              ws?.send(JSON.stringify(payload));
              return;
            }

            if (message.trnm === "REAL" && Array.isArray(message.data)) {
              message.data.forEach((real) => {
                if (real.type !== "0B" || real.item !== code) {
                  return;
                }
                const currentPrice = parseNumber(real.values["10"]);
                const tradeVolume = parseNumber(real.values["911"]);
                const tradeTime = real.values["908"];

                updateRealtime({
                  price: currentPrice,
                  volume: tradeVolume,
                  time: tradeTime
                    ? `${tradeTime.slice(0, 2)}:${tradeTime.slice(
                        2,
                        4
                      )}:${tradeTime.slice(4, 6)}`
                    : undefined,
                });
              });
            }
          } catch (error) {
            console.error("[useRealtimeQuote] message parse error", error);
          }
        };

        ws.onerror = (error) => {
          console.error("[useRealtimeQuote] websocket error", error);
        };

        ws.onclose = () => {
          setConnectionStatus("disconnected");
          scheduleReconnect();
        };
      } catch (error) {
        console.error("[useRealtimeQuote] connect error", error);
        setConnectionStatus("disconnected");
        scheduleReconnect();
      }
    };

    connect();

    return () => {
      isActive = false;
      cleanup();
      setConnectionStatus("disconnected");
    };
  }, [code, setConnectionStatus, updateRealtime]);

  return { price, volume, time };
}
