"use client";

import { useState, useMemo, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GuideSection } from "./GuideSection";
import { GuideCard } from "./GuideCard";
import {
  guideSections,
  allGuideItems,
  categoryIcons,
  type GuideCategory,
} from "@/data/stockGuide";

/**
 * 주식 가이드 메인 페이지 컴포넌트
 *
 * 초보자를 위한 PPT 카드 스타일 학습 UI
 */
export function StockGuidePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [compact, setCompact] = useState(false);
  const [activeCategory, setActiveCategory] = useState<GuideCategory | null>(null);

  // 검색 필터링
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return null;

    return allGuideItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.oneLiner.toLowerCase().includes(query) ||
        item.bullets.some((b) => b.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  // 카테고리 필터링
  const filteredSections = useMemo(() => {
    if (!activeCategory) return guideSections;
    return guideSections.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  // 카테고리 클릭 핸들러
  const handleCategoryClick = useCallback((category: GuideCategory) => {
    setActiveCategory((prev) => (prev === category ? null : category));
    setSearchQuery("");
  }, []);

  // 검색 초기화
  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  // 카테고리 목록
  const categories = Object.entries(categoryIcons) as [GuideCategory, string][];

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      {/* 페이지 헤더 */}
      <header className="relative border-b border-zinc-200/70 bg-gradient-to-br from-white via-amber-50/30 to-white pb-8 pt-10 dark:border-zinc-800 dark:from-zinc-900 dark:via-amber-900/10 dark:to-zinc-950">
        {/* 배경 장식 */}
        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-gradient-to-br from-amber-500/5 to-transparent blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4">
          {/* 타이틀 */}
          <div className="mb-6 text-center">
            <span className="mb-4 inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
              투자 가이드
            </span>
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              주식{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                가이드
              </span>
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 sm:text-base">
              초보 투자자를 위한 핵심 용어와 개념을 한눈에 정리했어요
            </p>
            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              * 교육 목적의 정보이며, 투자 조언이 아닙니다
            </p>
          </div>

          {/* 검색 + 토글 */}
          <div className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Input
                id="guide-search"
                name="guide-search"
                type="search"
                placeholder="용어나 개념 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "h-11 rounded-xl border-zinc-200 bg-white/80 pl-10 pr-4 shadow-sm backdrop-blur-sm",
                  "placeholder:text-zinc-400 focus:border-amber-400 focus:ring-amber-400",
                  "dark:border-zinc-700 dark:bg-zinc-800/80 dark:placeholder:text-zinc-500 dark:focus:border-amber-500"
                )}
              />
              <svg
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {isSearching && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  aria-label="검색 초기화"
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

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCompact((prev) => !prev)}
              className={cn(
                "h-11 shrink-0 rounded-xl px-4 text-sm shadow-sm",
                compact && "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
              )}
            >
              {compact ? "자세히 보기" : "요약 보기"}
            </Button>
          </div>

          {/* 카테고리 필터 */}
          <div className="mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-2">
            {categories.map(([category, icon]) => (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all shadow-sm",
                  activeCategory === category
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/20"
                    : "bg-white text-zinc-600 hover:bg-amber-50 hover:text-amber-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-amber-900/30 dark:hover:text-amber-300",
                  "border border-zinc-200 dark:border-zinc-700",
                  activeCategory === category && "border-transparent"
                )}
              >
                <span>{icon}</span>
                <span>{category}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 콘텐츠 영역 */}
      <main className="relative mx-auto max-w-6xl px-4 py-10">
        {/* 검색 결과 */}
        {isSearching && (
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  &quot;{searchQuery}&quot;
                </span>{" "}
                검색 결과{" "}
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {filteredItems?.length ?? 0}
                </span>
                건
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSearch}
                className="text-xs"
              >
                전체 보기
              </Button>
            </div>

            {filteredItems && filteredItems.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredItems.map((item) => (
                  <GuideCard key={item.id} item={item} compact={compact} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-3 rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
                  <svg
                    className="h-8 w-8 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  검색 결과가 없습니다
                </p>
                <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                  다른 키워드로 검색해 보세요
                </p>
              </div>
            )}
          </div>
        )}

        {/* 섹션별 콘텐츠 */}
        {!isSearching && (
          <div className="space-y-16">
            {filteredSections.map((section) => (
              <GuideSection
                key={section.id}
                section={section}
                compact={compact}
              />
            ))}
          </div>
        )}

        {/* 푸터 디스클레이머 */}
        <footer className="mt-16 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <div className="rounded-2xl border border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-50/50 p-6 dark:border-amber-800/30 dark:from-amber-900/20 dark:to-orange-900/10">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                본 가이드는 교육 목적으로 제공되며, 투자 권유나 매매 추천이
                아닙니다.
                <br />
                실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
