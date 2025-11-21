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

export function useNewsSearch(keyword?: string | null) {
  const trimmed = keyword?.trim() ?? "";
  const enabled = trimmed.length > 0;

  return useQuery({
    queryKey: ["news-search", trimmed],
    queryFn: () => fetchNews(trimmed),
    enabled,
    staleTime: 1000 * 60 * 5,
    refetchInterval: enabled ? 1000 * 60 * 5 : false,
  });
}
