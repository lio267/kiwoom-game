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
const REFRESH_INTERVAL = 30_000; // 30초마다 백그라운드 새로고침
const DELAY_THRESHOLD = 3_000;
const TIMEOUT_THRESHOLD = 10_000;
const RETRY_DELAY_BASE = 1000; // 재시도 기본 대기 시간

/** 지연 함수 */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

  // 429 Rate Limit 에러 처리 - React Query retry에서 처리하도록 에러 던짐
  if (response.status === 429) {
    const error = new Error("요청이 너무 많습니다. 잠시 후 다시 시도합니다.");
    (error as Error & { status: number }).status = 429;
    throw error;
  }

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
    queries: codes.map((code, index) => ({
      queryKey: ["compare-stock", code, period],
      queryFn: async () => {
        // 병렬 호출 시 Rate Limit 방지를 위해 약간의 지연 추가
        if (index > 0) {
          await delay(index * 100); // 종목마다 100ms 간격
        }
        return fetchCompareStock(code, period);
      },
      enabled: Boolean(code),
      staleTime: STALE_TIME,
      gcTime: GC_TIME,
      refetchInterval: REFRESH_INTERVAL,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: "always",
      // 429 에러 시 재시도 (지수 백오프)
      retry: (failureCount: number, error: Error & { status?: number }) => {
        if (error?.status === 429 && failureCount < 3) {
          return true;
        }
        return failureCount < 2;
      },
      retryDelay: (attemptIndex: number) =>
        Math.min(RETRY_DELAY_BASE * 2 ** attemptIndex, 5000),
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

  // queries 배열의 data만 추출하여 안정적인 의존성 생성
  // (queries 배열 참조는 매 렌더마다 변경되므로 직접 의존하면 불필요한 재계산 발생)
  const loadedCodes = useMemo(
    () =>
      queries
        .filter((q) => q?.data)
        .map((q) => q.data!.code)
        .sort()
        .join(","),
    [queries]
  );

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCodes, codes]);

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
