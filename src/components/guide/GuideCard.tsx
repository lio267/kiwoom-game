"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { GuideItem } from "@/data/stockGuide";

type GuideCardProps = {
  item: GuideItem;
  /** 요약 모드 (예시 숨김) */
  compact?: boolean;
};

/**
 * 학습 카드 컴포넌트
 *
 * PPT 슬라이드처럼 한눈에 정보를 전달하는 카드 UI
 * - 배지 + 제목 + 한줄 정의 + 핵심 포인트 3개 + (선택) 예시
 */
export const GuideCard = memo(function GuideCard({
  item,
  compact = false,
}: GuideCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border bg-white p-5",
        "border-zinc-200/80 shadow-sm transition-all duration-200",
        "hover:border-zinc-300 hover:shadow-md",
        "dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
      )}
    >
      {/* 상단: 배지 + 제목 */}
      <header className="mb-3">
        <span
          className={cn(
            "mb-2.5 inline-flex items-center rounded-md px-2 py-0.5",
            "text-[10px] font-medium uppercase tracking-wide",
            "bg-indigo-50 text-indigo-600",
            "dark:bg-indigo-950/50 dark:text-indigo-400"
          )}
        >
          {item.tag}
        </span>
        <h3 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-white">
          {item.title}
        </h3>
      </header>

      {/* 한줄 정의 */}
      <p className="mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {item.oneLiner}
      </p>

      {/* 핵심 포인트 3개 */}
      <ul className="mb-4 flex-1 space-y-2">
        {item.bullets.map((bullet, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300"
          >
            <span
              className={cn(
                "mt-1.5 h-1 w-1 shrink-0 rounded-full",
                "bg-zinc-400 dark:bg-zinc-500"
              )}
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      {/* 예시 (compact 모드가 아닐 때만 표시) */}
      {!compact && item.example && (
        <footer
          className={cn(
            "mt-auto rounded-lg border-l-2 bg-zinc-50 py-2 pl-3 pr-2",
            "border-zinc-300 dark:border-zinc-600 dark:bg-zinc-800/50"
          )}
        >
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            <span className="mr-1 font-medium text-zinc-600 dark:text-zinc-300">
              예시
            </span>
            {item.example}
          </p>
        </footer>
      )}
    </article>
  );
});
