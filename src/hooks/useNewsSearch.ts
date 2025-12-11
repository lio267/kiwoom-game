import { useQuery } from "@tanstack/react-query";

export type NewsItem = {
  id: number;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
  category: "news";
};

type UseNewsSearchOptions = {
  /** 종목명 (queryKey 식별자로 사용) */
  stockName?: string | null;
};

const fetchNews = async (keyword: string): Promise<NewsItem[]> => {
  const response = await fetch(
    `/api/news?query=${encodeURIComponent(keyword)}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "뉴스 검색에 실패했습니다.");
  }
  const payload = (await response.json()) as { data: NewsItem[] };
  return payload.data;
};

/**
 * 뉴스 검색 훅
 *
 * @param keyword - 검색 쿼리 문자열 (예: "두산에너빌리티")
 * @param options - 추가 옵션 (stockName: queryKey 식별용)
 */
export function useNewsSearch(
  keyword?: string | null,
  options?: UseNewsSearchOptions
) {
  const trimmed = keyword?.trim() ?? "";
  const enabled = trimmed.length > 0;

  // queryKey: 종목명 기반 캐싱
  const stockName = options?.stockName?.trim() ?? "";
  const queryKey = stockName
    ? ["news", stockName, trimmed]
    : ["news-search", trimmed];

  return useQuery({
    queryKey,
    queryFn: () => fetchNews(trimmed),
    enabled,
    staleTime: 1000 * 60 * 5, // 5분간 fresh 상태 유지
    gcTime: 1000 * 60 * 10, // 10분간 캐시 유지
    refetchInterval: enabled ? 1000 * 60 * 5 : false,
    refetchOnMount: "always", // 마운트 시 항상 refetch
  });
}
