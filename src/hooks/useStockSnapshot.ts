"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCachedSnapshot } from "@/lib/cache/marketDataCache";
import type { StockSnapshot } from "@/types";

type UseStockSnapshotOptions = {
  enabled?: boolean;
};

export type SnapshotDelayStatus = "loading" | "delayed" | "timeout";

export function useStockSnapshot(
  code?: string | null,
  options: UseStockSnapshotOptions = {}
) {
  const enabled = Boolean(code) && (options.enabled ?? true);

  const [delayStatus, setDelayStatus] =
    useState<SnapshotDelayStatus>("loading");
  const delayTimers = useRef<{
    delay?: number;
    timeout?: number;
  }>({});

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const delayTimer = window.setTimeout(() => {
      setDelayStatus((prev) => (prev === "loading" ? "delayed" : prev));
    }, 3_000);
    const timeoutTimer = window.setTimeout(() => {
      setDelayStatus("timeout");
    }, 10_000);
    delayTimers.current = { delay: delayTimer, timeout: timeoutTimer };

    return () => {
      if (delayTimer) {
        window.clearTimeout(delayTimer);
      }
      if (timeoutTimer) {
        window.clearTimeout(timeoutTimer);
      }
    };
  }, [enabled, code]);

  const queryResult = useQuery<StockSnapshot>({
    queryKey: ["stock-snapshot", code],
    enabled,
    queryFn: async () => {
      if (!code) {
        throw new Error("종목 코드가 필요합니다.");
      }
      return getCachedSnapshot(code);
    },
    staleTime: 5_000,
    gcTime: 60_000,
    refetchInterval: 5_000,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;
      if (status === 429) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const rateLimited =
    Boolean(queryResult.data?.rateLimited) ||
    ((queryResult.error as { response?: { status?: number } })?.response?.status ===
      429);

  const isInitialLoading =
    queryResult.status === "pending" && !queryResult.data && !queryResult.error;

  return {
    ...queryResult,
    rateLimited,
    delayStatus,
    isInitialLoading,
  };
}

export type UseStockSnapshotResult = ReturnType<typeof useStockSnapshot>;
