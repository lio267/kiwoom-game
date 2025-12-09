/**
 * 뉴스/공시 관련 타입 정의
 */

export type NewsCategory = "news" | "disclosure" | "report";

export type NewsItem = {
  id: string | number;
  title: string;
  summary?: string;
  contentSnippet?: string;
  source: string;
  url: string;
  publishedAt: string;
  category?: NewsCategory;
};

export type NormalizedNewsItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: Date;
  category: NewsCategory;
};

export type NewsTabType = "all" | "news" | "disclosure" | "report";

export type NewsSortType = "latest" | "relevance";

export type NewsPeriodFilter = "24h" | "7d" | "30d" | "all";

export type NewsFilterState = {
  tab: NewsTabType;
  sort: NewsSortType;
  period: NewsPeriodFilter;
  keyword: string;
};
