import { useQuery } from "@tanstack/react-query";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";

type SearchResponse = { results: StockInfoItem[] };

const fetcher = async (keyword: string): Promise<StockInfoItem[]> => {
  const params = new URLSearchParams({ q: keyword });
  const response = await fetch(`/api/stocks/search?${params}`, {
    method: "GET",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("종목 검색에 실패했습니다.");
  }
  const data = (await response.json()) as SearchResponse;
  return data.results;
};

export function useStockSearch(keyword: string) {
  const enabled = keyword.trim().length > 0;

  return useQuery({
    queryKey: ["stock-search", keyword],
    queryFn: () => fetcher(keyword),
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}
