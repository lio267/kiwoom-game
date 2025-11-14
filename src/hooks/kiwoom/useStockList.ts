import { useQuery } from "@tanstack/react-query";
import { getStockList } from "@/lib/kiwoom-rest";

type UseStockListOptions = {
  enabled?: boolean;
  tokenReady?: boolean;
};

export function useStockList({
  enabled = true,
  tokenReady = true,
}: UseStockListOptions = {}) {
  const canFetch = enabled && tokenReady;

  return useQuery({
    queryKey: ["stock-list"],
    queryFn: getStockList,
    enabled: canFetch,
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attempt) => Math.min(15_000, 5_000 * (attempt + 1)),
  });
}
