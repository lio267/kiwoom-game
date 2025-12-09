/**
 * 뉴스 필터링 유틸리티
 */

import type {
  NormalizedNewsItem,
  NewsTabType,
  NewsPeriodFilter,
} from "./types";
import { getPeriodStartDate } from "./time";

/**
 * 탭(카테고리) 기준 필터링
 */
export function filterByTab(
  items: NormalizedNewsItem[],
  tab: NewsTabType
): NormalizedNewsItem[] {
  if (tab === "all") {
    return items;
  }

  // tab과 category 매핑
  const categoryMap: Record<Exclude<NewsTabType, "all">, string> = {
    news: "news",
    disclosure: "disclosure",
    report: "report",
  };

  const targetCategory = categoryMap[tab];
  return items.filter((item) => item.category === targetCategory);
}

/**
 * 기간 기준 필터링
 */
export function filterByPeriod(
  items: NormalizedNewsItem[],
  period: NewsPeriodFilter
): NormalizedNewsItem[] {
  const startDate = getPeriodStartDate(period);

  if (!startDate) {
    return items;
  }

  return items.filter((item) => item.publishedAt >= startDate);
}

/**
 * 키워드 기준 필터링 (제목 + 요약에서 검색)
 */
export function filterByKeyword(
  items: NormalizedNewsItem[],
  keyword: string
): NormalizedNewsItem[] {
  const trimmed = keyword.trim().toLowerCase();

  if (!trimmed) {
    return items;
  }

  return items.filter((item) => {
    const title = item.title.toLowerCase();
    const summary = item.summary.toLowerCase();
    return title.includes(trimmed) || summary.includes(trimmed);
  });
}

/**
 * 모든 필터 조건 적용
 */
export function filterNews(
  items: NormalizedNewsItem[],
  options: {
    tab?: NewsTabType;
    period?: NewsPeriodFilter;
    keyword?: string;
  }
): NormalizedNewsItem[] {
  let result = items;

  if (options.tab) {
    result = filterByTab(result, options.tab);
  }

  if (options.period) {
    result = filterByPeriod(result, options.period);
  }

  if (options.keyword) {
    result = filterByKeyword(result, options.keyword);
  }

  return result;
}

/**
 * 각 카테고리별 아이템 개수 계산
 */
export function countByCategory(items: NormalizedNewsItem[]): Record<NewsTabType, number> {
  const counts = {
    all: items.length,
    news: 0,
    disclosure: 0,
    report: 0,
  };

  for (const item of items) {
    if (item.category === "news") {
      counts.news++;
    } else if (item.category === "disclosure") {
      counts.disclosure++;
    } else if (item.category === "report") {
      counts.report++;
    }
  }

  return counts;
}
