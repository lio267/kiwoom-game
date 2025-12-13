"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useInvestorFlowStore,
  type InvestorDailyData,
} from "@/store/useInvestorFlowStore";

/**
 * 투자자 수급 API 응답 타입
 */
interface InvestorFlowApiResponse {
  code: string;
  data: InvestorDailyData[];
  cumulative5Days: {
    individual: number;
    foreign: number;
    institution: number;
  };
  updatedAt: string;
}

/**
 * 투자자 수급 데이터를 서버에서 가져오는 함수
 */
async function fetchInvestorFlow(code: string): Promise<InvestorFlowApiResponse> {
  const response = await fetch(`/api/kiwoom/investor/${code}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const status = response.status;

    // 토큰 만료
    if (status === 401) {
      throw new Error("AUTH_EXPIRED");
    }
    // Rate limit
    if (status === 429) {
      throw new Error("RATE_LIMIT");
    }
    // 키움 API 오류
    if (status === 502) {
      throw new Error("KIWOOM_ERROR");
    }
    // 서버 오류
    if (status >= 500) {
      throw new Error("SERVER_ERROR");
    }
    throw new Error(error.message || "Failed to fetch investor flow data");
  }

  return response.json();
}

type UseInvestorFlowOptions = {
  enabled?: boolean;
  refetchInterval?: number;
};

/**
 * 투자자 수급 데이터 조회 훅
 *
 * @param code 종목코드 (6자리)
 * @param options 옵션
 * @returns 투자자 수급 데이터 및 상태
 */
export function useInvestorFlow(
  code?: string | null,
  options: UseInvestorFlowOptions = {}
) {
  const { enabled = true, refetchInterval = 60_000 } = options;

  const {
    setDailyData,
    setLoading,
    setError,
    setStockCode,
    dailyData,
    cumulative5Days,
    isLoading: storeLoading,
    error: storeError,
    updatedAt,
  } = useInvestorFlowStore();

  const queryEnabled = Boolean(code) && enabled;

  const queryResult = useQuery<InvestorFlowApiResponse>({
    queryKey: ["investor-flow", code],
    enabled: queryEnabled,
    queryFn: async () => {
      if (!code) {
        throw new Error("종목 코드가 필요합니다.");
      }
      return fetchInvestorFlow(code);
    },
    staleTime: 30_000, // 30초 동안 fresh
    gcTime: 300_000, // 5분 캐시
    refetchInterval: queryEnabled ? refetchInterval : false,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      // 인증 오류, rate limit은 재시도하지 않음
      if (error instanceof Error) {
        const msg = error.message;
        if (msg === "AUTH_EXPIRED" || msg === "RATE_LIMIT") {
          return false;
        }
      }
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  // 종목코드 변경 시 스토어 초기화
  useEffect(() => {
    if (code) {
      setStockCode(code);
    }
  }, [code, setStockCode]);

  // 쿼리 상태를 스토어에 동기화
  useEffect(() => {
    if (queryResult.isLoading || queryResult.isFetching) {
      setLoading(true);
    } else if (queryResult.error) {
      const message =
        queryResult.error instanceof Error
          ? queryResult.error.message
          : "알 수 없는 오류가 발생했습니다.";

      let userMessage = message;
      if (message === "AUTH_EXPIRED") {
        userMessage = "인증이 만료되었습니다. 페이지를 새로고침해주세요.";
      } else if (message === "RATE_LIMIT") {
        userMessage = "요청이 많아 잠시 후 다시 시도해주세요.";
      } else if (message === "KIWOOM_ERROR") {
        userMessage = "키움 API 오류가 발생했습니다.";
      } else if (message === "SERVER_ERROR") {
        userMessage = "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
      }

      setError(userMessage);
    } else if (queryResult.data) {
      setDailyData(queryResult.data.data);
    }
  }, [
    queryResult.isLoading,
    queryResult.isFetching,
    queryResult.error,
    queryResult.data,
    setLoading,
    setError,
    setDailyData,
  ]);

  // 에러 타입 분류
  const errorType =
    queryResult.error instanceof Error
      ? queryResult.error.message === "AUTH_EXPIRED"
        ? "auth"
        : queryResult.error.message === "RATE_LIMIT"
          ? "rateLimit"
          : queryResult.error.message === "KIWOOM_ERROR"
            ? "kiwoom"
            : queryResult.error.message === "SERVER_ERROR"
              ? "server"
              : "unknown"
      : null;

  return {
    // 데이터
    data: dailyData,
    cumulative5Days,
    updatedAt,

    // 상태
    isLoading: queryResult.isLoading || storeLoading,
    isFetching: queryResult.isFetching,
    isError: queryResult.isError,
    error: storeError,
    errorType,

    // 액션
    refetch: queryResult.refetch,
  };
}

export type UseInvestorFlowResult = ReturnType<typeof useInvestorFlow>;
