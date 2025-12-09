/**
 * 뉴스 정렬 유틸리티
 */

import type { NormalizedNewsItem, NewsSortType } from "./types";

/**
 * 최신순 정렬 (내림차순)
 */
export function sortByLatest(items: NormalizedNewsItem[]): NormalizedNewsItem[] {
  return [...items].sort(
    (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
  );
}

/**
 * 관련도순 정렬 (현재는 최신순과 동일 - 향후 AI/스코어 기반 확장 가능)
 * @todo 백엔드에서 relevance score 제공 시 활용
 */
export function sortByRelevance(items: NormalizedNewsItem[]): NormalizedNewsItem[] {
  // 현재는 최신순으로 폴백
  // 향후 item.relevanceScore 등이 추가되면 이 로직 수정
  return sortByLatest(items);
}

/**
 * 정렬 타입에 따른 정렬 수행
 */
export function sortNews(
  items: NormalizedNewsItem[],
  sortType: NewsSortType
): NormalizedNewsItem[] {
  switch (sortType) {
    case "latest":
      return sortByLatest(items);
    case "relevance":
      return sortByRelevance(items);
    default:
      return sortByLatest(items);
  }
}
