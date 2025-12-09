"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import type {
  ComparePeriod,
  CompareStockResponse,
} from "@/types";

type LoadingStatus = "loading" | "delayed" | "timeout";

const STALE_TIME = 60_000;
const GC_TIME = 300_000;
const REFRESH_INTERVAL = 5_000;
const DELAY_THRESHOLD = 3_000;
const TIMEOUT_THRESHOLD = 10_000;

const fetchCompareStock = async (
  code: string,
  period: ComparePeriod
): Promise<CompareStockResponse> => {
  if (!code) {
    throw new Error("종목 코드가 필요합니다.");
  }
  const params = new URLSearchParams({ period });
  const response = await fetch(`/api/compare/${code}?${params.toString()}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("비교 데이터를 불러오지 못했습니다.");
  }
  const payload = (await response.json()) as {
    data?: CompareStockResponse | null;
    error?: string;
  };
  if (!payload?.data) {
    throw new Error(payload?.error ?? "데이터가 비어 있습니다.");
  }
  return payload.data;
};

type StatusEntry = {
  status: LoadingStatus;
  delayTimer: number;
  timeoutTimer: number;
};

const clearTimers = (entry?: StatusEntry) => {
  if (!entry) {
    return;
  }
  window.clearTimeout(entry.delayTimer);
  window.clearTimeout(entry.timeoutTimer);
};

export function useCompareStockQueries(
  codes: string[],
  period: ComparePeriod
) {
  const queries = useQueries({
    queries: codes.map((code) => ({
      queryKey: ["compare-stock", code, period],
      queryFn: () => fetchCompareStock(code, period),
      enabled: Boolean(code),
      staleTime: STALE_TIME,
      gcTime: GC_TIME,
      refetchInterval: REFRESH_INTERVAL,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: "always",
    })),
  });

  const statusRef = useRef(new Map<string, StatusEntry>());
  const [loadingStatuses, setLoadingStatuses] = useState<
    Record<string, LoadingStatus>
  >({});

  const syncStatuses = useCallback(() => {
    const snapshot: Record<string, LoadingStatus> = {};
    statusRef.current.forEach((entry, code) => {
      snapshot[code] = entry.status;
    });
    setLoadingStatuses(snapshot);
  }, []);

  useEffect(() => {
    let syncTimer: number | null = null;
    let didMutate = false;
    const activeCodes = new Set(codes);
    // cleanup statuses for removed codes
    statusRef.current.forEach((entry, code) => {
      if (!activeCodes.has(code)) {
        clearTimers(entry);
        statusRef.current.delete(code);
        didMutate = true;
      }
    });

    codes.forEach((code, index) => {
      const query = queries[index];
      if (!query) {
        return;
      }
      const entry = statusRef.current.get(code);
      if (query.data || query.isError) {
        if (entry) {
          clearTimers(entry);
          statusRef.current.delete(code);
          didMutate = true;
        }
        return;
      }

      if (query.fetchStatus === "fetching" && !entry) {
        const delayTimer = window.setTimeout(() => {
          const current = statusRef.current.get(code);
          if (current && current.status === "loading") {
            current.status = "delayed";
            syncStatuses();
          }
        }, DELAY_THRESHOLD);

        const timeoutTimer = window.setTimeout(() => {
          const current = statusRef.current.get(code);
          if (current && current.status !== "timeout") {
            current.status = "timeout";
            syncStatuses();
          }
        }, TIMEOUT_THRESHOLD);

        statusRef.current.set(code, {
          status: "loading",
          delayTimer,
          timeoutTimer,
        });
        didMutate = true;
      } else if (query.fetchStatus !== "fetching" && entry) {
        clearTimers(entry);
        statusRef.current.delete(code);
        didMutate = true;
      }
    });

    if (didMutate) {
      syncTimer = window.setTimeout(() => {
        syncStatuses();
      }, 0);
    }

    return () => {
      if (syncTimer !== null) {
        window.clearTimeout(syncTimer);
      }
    };
  }, [codes, queries, syncStatuses]);

  const stocks = useMemo(() => {
    const map = new Map<string, CompareStockResponse>();
    queries.forEach((query) => {
      if (query?.data) {
        map.set(query.data.code, query.data);
      }
    });
    return codes
      .map((code) => map.get(code))
      .filter((item): item is CompareStockResponse => Boolean(item));
  }, [queries, codes]);

  const pendingCodes = codes.filter(
    (code, index) => !queries[index]?.data
  );

  const errors: Record<string, string> = {};
  queries.forEach((query, index) => {
    if (query?.error) {
      const message =
        query.error instanceof Error
          ? query.error.message
          : "데이터를 불러오지 못했습니다.";
      errors[codes[index]] = message;
    }
  });

  const isInitialLoading =
    queries.length > 0 &&
    queries.every((query) => !query?.data && query.fetchStatus === "fetching");
  const isRefreshing =
    queries.some((query) => query?.isFetching) && !isInitialLoading;

  return {
    stocks,
    pendingCodes,
    errors,
    loadingStatuses,
    isInitialLoading,
    isRefreshing,
  };
}
