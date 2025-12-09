"use client";

import { memo } from "react";
import { GuideCard } from "./GuideCard";
import { categoryIcons } from "@/data/stockGuide";
import type { GuideSection as GuideSectionType } from "@/data/stockGuide";

type GuideSectionProps = {
  section: GuideSectionType;
  /** 요약 모드 */
  compact?: boolean;
};

/**
 * 가이드 섹션 컴포넌트
 *
 * 카테고리별로 카드를 그룹화하여 표시
 */
export const GuideSection = memo(function GuideSection({
  section,
  compact = false,
}: GuideSectionProps) {
  const icon = categoryIcons[section.category];

  return (
    <section id={section.id} className="scroll-mt-24">
      {/* 섹션 헤더 */}
      <header className="mb-6">
        <div className="flex items-center gap-2.5">
          <span className="text-xl" role="img" aria-hidden="true">
            {icon}
          </span>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
            {section.title}
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          {section.description}
        </p>
      </header>

      {/* 카드 그리드 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {section.items.map((item) => (
          <GuideCard key={item.id} item={item} compact={compact} />
        ))}
      </div>
    </section>
  );
});
