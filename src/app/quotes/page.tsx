"use client";

import { useEffect, useMemo } from "react";
import LiveChart from "@/components/LiveChart";
import { wsClient } from "@/lib/kiwoom/wsClient";
import { ensureKiwoomAccessToken } from "@/hooks/useKiwoomToken";
import { usePriceStore } from "@/lib/store/priceStore";

const STATUS_LABELS = {
  connected: "Connected",
  connecting: "Connecting",
  disconnected: "Disconnected",
} as const;

export default function QuotesPage() {
  const connectionStatus = usePriceStore((state) => state.connectionStatus);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        await ensureKiwoomAccessToken();
      } catch (error) {
        console.error("[QuotesPage] 토큰 확보 실패", error);
      }

      if (!isMounted) {
        return;
      }

      wsClient
        .connect({
          symbols: ["005930"],
          tradeType: "0B",
          useMockEndpoint: process.env.NEXT_PUBLIC_KIWOOM_USE_MOCK === "true",
        })
        .catch((error) =>
          console.error("[QuotesPage] WebSocket connect 실패", error)
        );
    };

    bootstrap();
    return () => {
      isMounted = false;
      wsClient.disconnect();
    };
  }, []);

  const statusClassName = useMemo(() => {
    switch (connectionStatus) {
      case "connected":
        return "text-emerald-500";
      case "connecting":
        return "text-amber-500";
      default:
        return "text-rose-500";
    }
  }, [connectionStatus]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-zinc-500">실시간 시세</p>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          삼성전자 체결 정보
        </h1>
        <p className="text-sm text-zinc-500">
          연결 상태:{" "}
          <span className={statusClassName}>
            {STATUS_LABELS[connectionStatus] ?? connectionStatus}
          </span>
        </p>
      </header>

      <section>
        <LiveChart />
      </section>
    </div>
  );
}
