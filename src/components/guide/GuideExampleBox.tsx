"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { GuideExample } from "@/data/stockGuide";

type GuideExampleBoxProps = {
  example: GuideExample;
};

/**
 * 가이드 카드 하단의 예시 박스 컴포넌트
 *
 * 핵심 숫자/상황을 눈에 띄게 강조하여
 * 사용자가 멍 때리고 있어도 직관적으로 이해할 수 있게 함
 */
export const GuideExampleBox = memo(function GuideExampleBox({
  example,
}: GuideExampleBoxProps) {
  return (
    <div
      className={cn(
        "mt-4 flex items-start gap-3 rounded-xl border px-4 py-3",
        "bg-amber-50 border-amber-200",
        // 다크모드: 불투명 어두운 amber 톤
        "dark:bg-[#1C1A14] dark:border-amber-900/60"
      )}
    >
      {/* 전구 아이콘 */}
      <div className="mt-0.5 shrink-0 text-lg" aria-hidden="true">
        💡
      </div>

      {/* 예시 콘텐츠 */}
      <div className="min-w-0 flex-1 space-y-1">
        {/* 레이블 (선택적) */}
        {example.label && (
          <div
            className={cn(
              "text-[10px] font-semibold uppercase tracking-wide",
              "text-amber-700 dark:text-amber-400"
            )}
          >
            {example.label}
          </div>
        )}

        {/* 하이라이트 (핵심 숫자/문장) */}
        <div
          className={cn(
            "text-[15px] font-bold leading-snug",
            "text-zinc-900 dark:text-zinc-50"
          )}
        >
          {example.highlight}
        </div>

        {/* 설명 */}
        <p
          className={cn(
            "text-xs leading-relaxed",
            "text-zinc-600 dark:text-zinc-300"
          )}
        >
          {example.description}
        </p>
      </div>
    </div>
  );
});
