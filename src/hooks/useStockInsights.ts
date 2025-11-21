import { useQuery } from "@tanstack/react-query";
import type { StockInsightsPayload } from "@/types/insights";

const fetchInsights = async (code: string): Promise<StockInsightsPayload> => {
  const response = await fetch(`/api/stock/${code}/insights`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("종목 인사이트를 불러오지 못했습니다.");
  }
  const payload = (await response.json()) as { data: StockInsightsPayload };
  return payload.data;
};

type UseStockInsightsOptions = {
  enabled?: boolean;
};

export function useStockInsights(
  code?: string | null,
  { enabled = true }: UseStockInsightsOptions = {}
) {
  const canFetch = Boolean(code) && enabled;

  return useQuery({
    queryKey: ["stock-insights", code],
    queryFn: () => fetchInsights(code as string),
    enabled: canFetch,
    staleTime: 1000 * 60 * 5,
    refetchInterval: canFetch ? 1000 * 60 * 3 : false,
  });
}
