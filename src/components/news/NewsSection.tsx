"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { SectionCard } from "@/components/common/SectionCard";
import { NewsTabs } from "./NewsTabs";
import { NewsFilters } from "./NewsFilters";
import { NewsSummary } from "./NewsSummary";
import { NewsList } from "./NewsList";
import {
  normalizeNewsItems,
  deduplicateNews,
  filterNews,
  sortNews,
  countByCategory,
  type NewsItem,
  type NewsTabType,
  type NewsSortType,
  type NewsPeriodFilter,
} from "@/lib/news";

type NewsSectionProps = {
  /** 뉴스 데이터 (API 응답 형태) */
  items: NewsItem[];
  /** 로딩 상태 */
  isLoading?: boolean;
  /** 에러 상태 */
  isError?: boolean;
  /** 에러 메시지 */
  errorMessage?: string;
  /** 종목 코드 (빈 상태 메시지용) */
  stockCode?: string;
  /** 종목명 (요약 영역용) */
  stockName?: string;
  /** 요약 영역 표시 여부 */
  showSummary?: boolean;
  /** 키워드 필터 표시 여부 */
  showKeywordFilter?: boolean;
};

const DEFAULT_FILTERS = {
  tab: "all" as NewsTabType,
  sort: "latest" as NewsSortType,
  period: "all" as NewsPeriodFilter,
  keyword: "",
};

export function NewsSection({
  items,
  isLoading = false,
  isError = false,
  errorMessage,
  stockCode,
  stockName,
  showSummary = true,
  showKeywordFilter = true,
}: NewsSectionProps) {
  // 필터 상태
  const [tab, setTab] = useState<NewsTabType>(DEFAULT_FILTERS.tab);
  const [sort, setSort] = useState<NewsSortType>(DEFAULT_FILTERS.sort);
  const [period, setPeriod] = useState<NewsPeriodFilter>(DEFAULT_FILTERS.period);
  const [keyword, setKeyword] = useState(DEFAULT_FILTERS.keyword);

  // 키워드 디바운스
  const deferredKeyword = useDeferredValue(keyword);

  // 정규화 + 중복 제거된 뉴스 데이터
  const normalizedItems = useMemo(() => {
    const normalized = normalizeNewsItems(items);
    return deduplicateNews(normalized);
  }, [items]);

  // 카테고리별 카운트 (탭에 표시)
  const categoryCounts = useMemo(
    () => countByCategory(normalizedItems),
    [normalizedItems]
  );

  // 필터링 + 정렬된 결과
  const filteredItems = useMemo(() => {
    const filtered = filterNews(normalizedItems, {
      tab,
      period,
      keyword: deferredKeyword,
    });
    return sortNews(filtered, sort);
  }, [normalizedItems, tab, period, deferredKeyword, sort]);

  // 필터 초기화
  const handleResetFilters = useCallback(() => {
    setTab(DEFAULT_FILTERS.tab);
    setSort(DEFAULT_FILTERS.sort);
    setPeriod(DEFAULT_FILTERS.period);
    setKeyword(DEFAULT_FILTERS.keyword);
  }, []);

  // 에러 상태
  if (isError) {
    return (
      <SectionCard
        title="뉴스·공시"
        description="선택한 종목과 관련된 최신 뉴스, 공시, 증권사 리포트를 모아서 제공합니다."
        padding="md"
      >
        <div className="flex flex-col items-center justify-center gap-2 py-8">
          <svg
            className="h-12 w-12 text-red-300 dark:text-red-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <p className="text-sm text-red-500 dark:text-red-400">
            {errorMessage || "뉴스를 불러오는 중 오류가 발생했습니다."}
          </p>
        </div>
      </SectionCard>
    );
  }

  // 종목 미선택 상태
  if (!stockCode && !isLoading && normalizedItems.length === 0) {
    return (
      <SectionCard
        title="뉴스·공시"
        description="선택한 종목과 관련된 최신 뉴스, 공시, 증권사 리포트를 모아서 제공합니다."
        padding="md"
      >
        <p className="py-8 text-center text-sm text-zinc-500">
          종목을 선택하면 뉴스가 표시됩니다.
        </p>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="뉴스·공시"
      description="선택한 종목과 관련된 최신 뉴스, 공시, 증권사 리포트를 모아서 제공합니다."
      padding="md"
      titleSpacing="normal"
    >
      <div className="space-y-4">
        {/* 탭 + 필터 영역 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <NewsTabs
            value={tab}
            onChange={setTab}
            counts={categoryCounts}
          />
          <NewsFilters
            sort={sort}
            period={period}
            keyword={keyword}
            onSortChange={setSort}
            onPeriodChange={setPeriod}
            onKeywordChange={setKeyword}
            showKeywordFilter={showKeywordFilter}
          />
        </div>

        {/* 요약 영역 */}
        {showSummary && (
          <NewsSummary
            items={filteredItems}
            isLoading={isLoading}
            stockName={stockName}
          />
        )}

        {/* 뉴스 리스트 (2열 그리드) */}
        <NewsList
          items={filteredItems}
          isLoading={isLoading}
          onResetFilters={handleResetFilters}
          emptyMessage={
            stockName || stockCode
              ? `${stockName || stockCode} 관련 소식이 없습니다.`
              : "해당 조건의 항목이 없습니다."
          }
          compact
          useGrid
          initialCount={8}
        />
      </div>
    </SectionCard>
  );
}
