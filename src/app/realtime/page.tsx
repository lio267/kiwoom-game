"use client";

import { useCallback, useEffect, useRef } from "react";
import { RealtimeSymbolSelector } from "@/components/realtime/RealtimeSymbolSelector";
import { RealtimePriceCard } from "@/components/realtime/RealtimePriceCard";
import { RealtimeTradesList } from "@/components/realtime/RealtimeTradesList";
import { RealtimeLogPanel } from "@/components/realtime/RealtimeLogPanel";
import { RealtimeSettingsSummary } from "@/components/realtime/RealtimeSettingsSummary";
import { RealtimeRefreshStatus } from "@/components/realtime/RealtimeRefreshStatus";
import { useRealtimeStore } from "@/store/realtimeStore";
import { useRealtimeSettings } from "@/store/realtimeSettingsStore";
import { usePolling } from "@/hooks/usePolling";
import type { RealtimePollResponse } from "@/types/realtime";

export default function RealtimePage() {
  const targetStock = useRealtimeStore((state) => state.targetStock);
  const setStatus = useRealtimeStore((state) => state.setStatus);
  const setLastPrice = useRealtimeStore((state) => state.setLastPrice);
  const setTrades = useRealtimeStore((state) => state.setTrades);
  const setPriceSeries = useRealtimeStore((state) => state.setPriceSeries);
  const pushLog = useRealtimeStore((state) => state.pushLog);
  const resetStream = useRealtimeStore((state) => state.resetStream);
  const autoRefresh = useRealtimeSettings((state) => state.autoRefresh);
  const refreshIntervalSec = useRealtimeSettings(
    (state) => state.refreshIntervalSec
  );
  const verboseLogging = useRealtimeSettings((state) => state.verboseLogging);

  const targetCode = targetStock?.code ?? null;
  const intervalMs = Math.max(5, refreshIntervalSec) * 1000;
  const pollingEnabled = Boolean(targetCode) && autoRefresh;
  const lastCodeRef = useRef<string | null>(null);

  useEffect(() => {
    const nextKey = pollingEnabled && targetCode ? targetCode : null;
    const previous = lastCodeRef.current;

    if (nextKey && nextKey !== previous) {
      resetStream();
      setStatus("connecting");
      if (verboseLogging) {
        pushLog(`자동 새로고침 시작: ${targetStock?.name ?? nextKey}`);
      }
    }

    if (!nextKey && previous) {
      resetStream();
      setStatus("idle");
      if (verboseLogging) {
        pushLog("자동 새로고침을 중지했습니다.");
      }
    }

    lastCodeRef.current = nextKey;
  }, [
    pollingEnabled,
    targetCode,
    resetStream,
    setStatus,
    pushLog,
    verboseLogging,
    targetStock?.name,
  ]);

  const pollRealtime = useCallback(async () => {
    if (!pollingEnabled || !targetCode) {
      return;
    }
    const params = new URLSearchParams({ code: targetCode });
    try {
      const response = await fetch(`/api/realtime/poll?${params.toString()}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("실시간 데이터를 불러오지 못했습니다.");
      }
      const payload = (await response.json()) as RealtimePollResponse;
      setLastPrice(payload.currentPrice);
      setPriceSeries(payload.priceHistory);
      setTrades(payload.trades);
      if (verboseLogging) {
        pushLog(
          `자동 갱신: ${payload.currentPrice.toLocaleString()}원 (${new Date(
            payload.timestamp
          ).toLocaleTimeString("ko-KR")})`
        );
      }
      setStatus("connected");
    } catch (error) {
      setStatus("error");
      pushLog(
        `가격 정보를 불러오지 못했습니다: ${
          error instanceof Error ? error.message : "알 수 없는 오류"
        }`
      );
    }
  }, [
    pollingEnabled,
    pushLog,
    setLastPrice,
    setPriceSeries,
    setStatus,
    setTrades,
    targetCode,
    verboseLogging,
  ]);

  usePolling(pollRealtime, intervalMs, {
    enabled: pollingEnabled,
    immediate: true,
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:py-12 lg:py-16">
      <div className="grid gap-6 lg:grid-cols-2">
        <RealtimeSymbolSelector />
        <RealtimeRefreshStatus />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <RealtimePriceCard />
        <RealtimeTradesList />
      </div>
      <RealtimeLogPanel />
      <RealtimeSettingsSummary />
    </div>
  );
}
