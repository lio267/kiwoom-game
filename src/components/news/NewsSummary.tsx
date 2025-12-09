"use client";

import { useMemo } from "react";
import type { NormalizedNewsItem } from "@/lib/news";

type NewsSummaryProps = {
  items: NormalizedNewsItem[];
  isLoading?: boolean;
  stockName?: string;
};

/**
 * 최근 뉴스 요약 영역
 * - 현재는 최신 3개 제목을 조합한 간단한 요약
 * - 향후 AI 연결을 위해 컴포넌트 분리
 */
export function NewsSummary({ items, isLoading, stockName }: NewsSummaryProps) {
  const summary = useMemo(() => {
    if (!items || items.length === 0) {
      return null;
    }

    // 최신 3개 뉴스 제목 추출
    const topTitles = items.slice(0, 3).map((item) => item.title);

    if (topTitles.length === 0) {
      return null;
    }

    // 간단한 요약 문구 생성
    const stockPrefix = stockName ? `${stockName} 관련 ` : "";
    const categoryCount = {
      news: items.filter((i) => i.category === "news").length,
      disclosure: items.filter((i) => i.category === "disclosure").length,
      report: items.filter((i) => i.category === "report").length,
    };

    const parts: string[] = [];
    if (categoryCount.news > 0) {
      parts.push(`뉴스 ${categoryCount.news}건`);
    }
    if (categoryCount.disclosure > 0) {
      parts.push(`공시 ${categoryCount.disclosure}건`);
    }
    if (categoryCount.report > 0) {
      parts.push(`리포트 ${categoryCount.report}건`);
    }

    const countSummary = parts.join(", ");

    return {
      headline: topTitles[0],
      countSummary: `${stockPrefix}${countSummary}이 확인되었습니다.`,
      subHeadlines: topTitles.slice(1),
    };
  }, [items, stockName]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/30">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <div className="mt-2 h-5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-700 dark:bg-zinc-800/30">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          요약할 뉴스가 없습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-amber-200/70 bg-amber-50/50 p-4 dark:border-amber-800/50 dark:bg-amber-900/10">
      <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-400">
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        오늘의 요약
      </div>

      <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 line-clamp-2">
        {summary.headline}
      </p>

      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
        {summary.countSummary}
      </p>

      {summary.subHeadlines.length > 0 && (
        <ul className="mt-2 space-y-1">
          {summary.subHeadlines.map((title, index) => (
            <li
              key={index}
              className="text-xs text-zinc-500 dark:text-zinc-500 line-clamp-1"
            >
              &bull; {title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
