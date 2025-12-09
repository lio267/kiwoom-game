/**
 * 뉴스 아이템 정규화 유틸리티
 */

import type { NewsItem, NormalizedNewsItem, NewsCategory } from "./types";

/**
 * HTML 엔티티 디코딩
 * 네이버 뉴스 API 등에서 반환하는 &quot;, &amp;, &lt;, &gt; 등을 원래 문자로 변환
 */
function decodeHtmlEntities(text: string): string {
  if (!text) return text;

  return text
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<b>/g, '')
    .replace(/<\/b>/g, '')
    .replace(/&nbsp;/g, ' ');
}

/**
 * category 필드가 없는 경우 기본값 추론
 * - 현재는 단순히 "news"로 기본 설정
 * - 향후 source나 title 기반 휴리스틱 추가 가능
 */
function inferCategory(item: NewsItem): NewsCategory {
  // source 기반 추론 (예시)
  const source = item.source?.toLowerCase() ?? "";

  if (source.includes("dart") || source.includes("공시")) {
    return "disclosure";
  }

  if (source.includes("리포트") || source.includes("증권")) {
    return "report";
  }

  // 기본값
  return item.category ?? "news";
}

/**
 * 다양한 형태의 뉴스 아이템을 표준 형식으로 정규화
 */
export function normalizeNewsItem(item: NewsItem): NormalizedNewsItem {
  const publishedAt = item.publishedAt
    ? new Date(item.publishedAt)
    : new Date();

  // summary가 없으면 contentSnippet 사용
  const rawSummary = item.summary ?? item.contentSnippet ?? "";

  return {
    id: String(item.id),
    title: decodeHtmlEntities(item.title ?? ""),
    summary: decodeHtmlEntities(rawSummary),
    source: item.source ?? "알 수 없음",
    url: item.url ?? "#",
    publishedAt,
    category: inferCategory(item),
  };
}

/**
 * 뉴스 아이템 배열 정규화
 */
export function normalizeNewsItems(items: NewsItem[]): NormalizedNewsItem[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item) => item && typeof item === "object")
    .map(normalizeNewsItem);
}

/**
 * 제목 유사도 기반 중복 제거
 * - 정확히 같은 제목 제거
 * - 80% 이상 유사한 제목 제거 (앞부분 비교)
 */
export function deduplicateNews(items: NormalizedNewsItem[]): NormalizedNewsItem[] {
  if (items.length === 0) return [];

  const seen = new Set<string>();
  const result: NormalizedNewsItem[] = [];

  for (const item of items) {
    // 제목 정규화: 공백/특수문자 제거, 소문자 변환
    const normalizedTitle = item.title
      .toLowerCase()
      .replace(/[^가-힣a-z0-9]/g, "")
      .trim();

    // 정확히 같은 제목 체크
    if (seen.has(normalizedTitle)) {
      continue;
    }

    // 앞부분 20자로 유사도 체크 (짧은 제목도 처리)
    const titlePrefix = normalizedTitle.slice(0, 20);
    let isDuplicate = false;

    for (const seenTitle of seen) {
      const seenPrefix = seenTitle.slice(0, 20);
      // 접두사가 같으면 중복으로 간주
      if (titlePrefix.length >= 10 && titlePrefix === seenPrefix) {
        isDuplicate = true;
        break;
      }
    }

    if (!isDuplicate) {
      seen.add(normalizedTitle);
      result.push(item);
    }
  }

  return result;
}
