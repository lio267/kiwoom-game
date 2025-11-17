import { useQuery } from "@tanstack/react-query";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";

type SearchResponse = { results: StockInfoItem[] };

const MIN_KEYWORD_LENGTH = 2;

const isSingleJamo = (value: string) => /^[\u3130-\u318F]$/.test(value);

const fetcher = async (keyword: string): Promise<StockInfoItem[]> => {
  const trimmed = keyword.trim();
  if (
    trimmed.length < MIN_KEYWORD_LENGTH ||
    isSingleJamo(trimmed)
  ) {
    return [];
  }

  const params = new URLSearchParams({ q: trimmed });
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
  const trimmed = keyword.trim();
  const enabled =
    trimmed.length >= MIN_KEYWORD_LENGTH && !isSingleJamo(trimmed);

  return useQuery({
    queryKey: ["stock-search", trimmed],
    queryFn: () => fetcher(trimmed),
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}
