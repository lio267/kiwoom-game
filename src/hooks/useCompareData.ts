"use client";

import { useQuery } from "@tanstack/react-query";
import { CompareApiResponse, ComparePeriod } from "@/types/compare";

export function useCompareData(
  codes: string[],
  period: ComparePeriod,
  enabled = true
) {
  const canFetch = enabled && codes.length >= 2;

  return useQuery<CompareApiResponse>({
    queryKey: ["compare-data", codes, period],
    enabled: canFetch,
    queryFn: async () => {
      const params = new URLSearchParams({
        codes: codes.join(","),
        period,
      });
      const response = await fetch(`/api/compare?${params.toString()}`);
      if (!response.ok) {
        throw new Error("비교 데이터를 불러오지 못했습니다.");
      }
      return (await response.json()) as CompareApiResponse;
    },
    staleTime: 1000 * 60 * 5,
    refetchInterval: canFetch ? 30_000 : false,
  });
}
