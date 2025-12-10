"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import { quickExamplesByCategory, type GuideCategory } from "@/data/stockGuide";

type GuideExamplesStripProps = {
  category: GuideCategory;
};

/**
 * 탭 상단 요약 예시 스트립 컴포넌트
 *
 * 현재 선택된 탭에 따라 2~4개의 작은 예시 카드를 가로로 표시
 * 스크롤 없이도 해당 카테고리의 핵심을 빠르게 파악할 수 있음
 */
export const GuideExamplesStrip = memo(function GuideExamplesStrip({
  category,
}: GuideExamplesStripProps) {
  const examples = quickExamplesByCategory[category] ?? [];

  if (!examples.length) return null;

  return (
    <div className="mb-6">
      {/* 스트립 헤더 */}
      <div className="mb-3 flex items-center gap-2">
        <span className="text-sm" aria-hidden="true">
          ⚡
        </span>
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          한눈에 보는 핵심 예시
        </span>
      </div>

      {/* 가로 스크롤 카드 컨테이너 */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-600">
        {examples.map((ex) => (
          <div
            key={ex.id}
            className={cn(
              "min-w-[200px] max-w-[240px] shrink-0 rounded-2xl border p-4",
              "bg-white shadow-sm",
              "border-zinc-200/80",
              "dark:bg-zinc-900/60 dark:border-zinc-700/80",
              "flex flex-col justify-between"
            )}
          >
            {/* 상단: 제목 + 부제 + 하이라이트 */}
            <div>
              {/* 제목 */}
              <div
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  "text-zinc-500 dark:text-zinc-400"
                )}
              >
                {ex.title}
              </div>

              {/* 부제 */}
              <div className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                {ex.subtitle}
              </div>

              {/* 하이라이트 (핵심 숫자) */}
              <div
                className={cn(
                  "mt-2 text-base font-bold leading-snug",
                  "text-zinc-900 dark:text-white"
                )}
              >
                {ex.highlight}
              </div>
            </div>

            {/* 하단: 푸터 설명 */}
            {ex.footer && (
              <div
                className={cn(
                  "mt-3 text-[11px] leading-snug",
                  "text-zinc-500 dark:text-zinc-400"
                )}
              >
                {ex.footer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});
