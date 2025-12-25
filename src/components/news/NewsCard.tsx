"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatRelativeTime, type NormalizedNewsItem, type NewsCategory } from "@/lib/news";

type NewsCardProps = {
  item: NormalizedNewsItem;
  isSelected?: boolean;
  onClick?: () => void;
  compact?: boolean;
};

const categoryConfig: Record<
  NewsCategory,
  { label: string; className: string }
> = {
  news: {
    label: "뉴스",
    className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700",
  },
  disclosure: {
    label: "공시",
    className: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-200 border-sky-200 dark:border-sky-700",
  },
  report: {
    label: "리포트",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-600",
  },
};

export function NewsCard({
  item,
  isSelected = false,
  onClick,
  compact = false,
}: NewsCardProps) {
  const config = categoryConfig[item.category] ?? categoryConfig.news;
  const relativeTime = formatRelativeTime(item.publishedAt);

  const handleClick = () => {
    onClick?.();
  };

  const cardContent = (
    <>
      {/* 헤더: 배지 + 출처 + 시간 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={cn("text-[10px] font-medium", config.className)}
          >
            {config.label}
          </Badge>
          <span className="text-xs text-zinc-600 dark:text-zinc-300">
            {item.source}
          </span>
        </div>
        <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
          {relativeTime}
        </span>
      </div>

      {/* 제목 */}
      <h3
        className={cn(
          "font-semibold text-zinc-900 dark:text-white",
          compact ? "text-sm line-clamp-1" : "text-base line-clamp-2"
        )}
      >
        {item.title}
      </h3>

      {/* 요약 (compact 모드에서는 숨김) */}
      {!compact && item.summary && (
        <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2">
          {item.summary}
        </p>
      )}

      {/* CTA */}
      <div className="flex items-center justify-end">
        <Link
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          상세 보기 &rarr;
        </Link>
      </div>
    </>
  );

  return (
    <article
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-4 transition-all",
        "bg-white dark:bg-[#161B22]",
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md",
        isSelected
          ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400"
          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
      )}
    >
      {cardContent}
    </article>
  );
}

/**
 * 로딩 스켈레톤
 */
export function NewsCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-zinc-200/70 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-5 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="h-4 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
      <div className={cn("animate-pulse rounded bg-zinc-200 dark:bg-zinc-700", compact ? "h-5" : "h-6")} />
      {!compact && (
        <div className="h-10 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      )}
      <div className="flex justify-end">
        <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  );
}
