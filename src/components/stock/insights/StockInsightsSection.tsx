"use client";

import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import { useStockInsights } from "@/hooks/useStockInsights";
import { useNewsSearch } from "@/hooks/useNewsSearch";
import { StockInvestorPanel } from "./StockInvestorPanel";
import { StockFinancialsPanel } from "./StockFinancialsPanel";
import { StockNewsPanel } from "./StockNewsPanel";
import type { StockInsightsPayload } from "@/types/insights";
import { SectionCard } from "@/components/common/SectionCard";

const EMPTY_INVESTORS: StockInsightsPayload["investors"] = {
  netFlows: [],
  programTrading: [],
  shortSale: [],
};

const EMPTY_FINANCIALS: StockInsightsPayload["financials"] = {
  annual: [],
  quarterly: [],
  consensus: [],
};

const buildNewsQuery = (
  stock: { name?: string | null; code?: string | null } | null | undefined
) => {
  if (!stock) {
    return "";
  }
  const parts = new Set<string>();
  const rawName = stock.name?.trim();
  if (rawName) {
    parts.add(rawName);
    const compact = rawName.replace(/\s+/g, "");
    if (compact && compact !== rawName) {
      parts.add(compact);
    }
  }
  const code = stock.code?.trim();
  if (code) {
    parts.add(code);
  }
  return Array.from(parts)
    .filter((value) => value.length > 0)
    .join(" OR ");
};

export function StockInsightsSection() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const code = selectedStock?.code;

  const {
    data,
    isLoading,
    isFetching,
    isError,
  } = useStockInsights(code, { enabled: Boolean(code) });

  const newsQuery = buildNewsQuery(selectedStock);
  const {
    data: newsResults,
    isLoading: isNewsLoading,
    isFetching: isNewsFetching,
    isError: isNewsError,
    error: newsError,
  } = useNewsSearch(newsQuery);

  const investors = data?.investors ?? EMPTY_INVESTORS;
  const financials = data?.financials ?? EMPTY_FINANCIALS;
  const updatedAt = data?.updatedAt;
  const pending = isLoading || isFetching;
  const newsPending = isNewsLoading || isNewsFetching;

  if (!code) {
    return (
      <SectionCard
        title="심화 분석 섹션"
        description="종목 검색에서 티커를 선택하면 수급/재무/뉴스 데이터가 여기에 표시됩니다."
        padding="md"
      >
        <p className="py-6 text-sm text-zinc-500">
          왼쪽 패널에서 종목을 먼저 선택해주세요.
        </p>
      </SectionCard>
    );
  }

  if (isError && !pending) {
    return (
      <SectionCard title="심화 분석 섹션" padding="md">
        <p className="text-sm text-red-500">
          종목 인사이트를 불러오는 중 오류가 발생했습니다. 잠시 뒤 다시 시도해주세요.
        </p>
      </SectionCard>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <StockInvestorPanel
        investors={investors}
        updatedAt={updatedAt}
        isLoading={pending && !data}
      />
      <StockFinancialsPanel financials={financials} isLoading={pending && !data} />
      <div className="lg:col-span-2">
        {isNewsError && !newsPending ? (
          <SectionCard title="뉴스·공시" padding="md">
            <p className="py-4 text-sm text-red-500">
              뉴스를 불러오는 중 오류가 발생했습니다.{" "}
              {newsError instanceof Error ? newsError.message : ""}
            </p>
          </SectionCard>
        ) : (
          <StockNewsPanel
            items={newsResults ?? []}
            code={newsQuery}
            isLoading={newsPending}
          />
        )}
      </div>
    </div>
  );
}
