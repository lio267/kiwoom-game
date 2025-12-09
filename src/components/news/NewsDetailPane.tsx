"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime, type NormalizedNewsItem, type NewsCategory } from "@/lib/news";

type NewsDetailPaneProps = {
  item: NormalizedNewsItem | null;
  onClose?: () => void;
};

const categoryConfig: Record<
  NewsCategory,
  { label: string; className: string }
> = {
  news: {
    label: "뉴스",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  disclosure: {
    label: "공시",
    className: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  },
  report: {
    label: "리포트",
    className: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
};

export function NewsDetailPane({ item, onClose }: NewsDetailPaneProps) {
  if (!item) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 dark:border-zinc-700 dark:bg-zinc-800/30">
        <svg
          className="h-16 w-16 text-zinc-300 dark:text-zinc-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          뉴스를 선택하면 상세 내용을 확인할 수 있습니다.
        </p>
      </div>
    );
  }

  const config = categoryConfig[item.category] ?? categoryConfig.news;
  const relativeTime = formatRelativeTime(item.publishedAt);
  const formattedDate = item.publishedAt.toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-200/70 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* 헤더 */}
      <div className="flex items-start justify-between border-b border-zinc-100 p-4 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={config.className}>
            {config.label}
          </Badge>
          <span className="text-xs text-zinc-500">{item.source}</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
            aria-label="닫기"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* 콘텐츠 */}
      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          {item.title}
        </h2>

        <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
          <span>{relativeTime}</span>
          <span>&bull;</span>
          <span>{formattedDate}</span>
        </div>

        {item.summary && (
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {item.summary}
          </p>
        )}
      </div>

      {/* 푸터 */}
      <div className="border-t border-zinc-100 p-4 dark:border-zinc-800">
        <Button asChild className="w-full">
          <Link
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            원문 보기
            <svg
              className="ml-2 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </Link>
        </Button>
      </div>
    </div>
  );
}
