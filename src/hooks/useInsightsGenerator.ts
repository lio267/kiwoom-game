/**
 * 동적 인사이트 생성 훅
 *
 * MY 종목, 실시간 시세 등을 기반으로
 * 클라이언트에서 런타임에 인사이트를 생성합니다.
 */

import { useMemo } from "react";
import { useMyStocksStore, type MyStock } from "@/store/myStocksStore";
import { STATIC_INSIGHTS, getStockName } from "@/data/insightFeed";
import { buildAiInsightsUrl } from "@/lib/utils";
import type { Insight } from "@/types";

/** 종목 시세 정보 (간단한 형태) */
interface StockQuote {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number;
}

interface UseInsightsGeneratorOptions {
  /** 실시간 시세 데이터 (MY 종목) */
  myStockQuotes?: StockQuote[];
  /** 현재 선택된 종목 (stocks 페이지용) */
  selectedStock?: { code: string; name: string } | null;
  /** 비교 중인 종목들 (compare 페이지용) */
  compareStocks?: Array<{ code: string; name: string }>;
}

/**
 * MY 종목 기반 동적 인사이트 생성
 */
function generateMyStockInsights(
  myStocks: MyStock[],
  quotes: StockQuote[]
): Insight[] {
  if (myStocks.length === 0) return [];

  const insights: Insight[] = [];
  const now = new Date().toISOString();

  // 시세 정보가 있는 경우에만 분석 인사이트 생성
  if (quotes.length > 0) {
    // 등락률 기준 정렬
    const sortedByChange = [...quotes].sort(
      (a, b) => Math.abs(b.changeRate) - Math.abs(a.changeRate)
    );

    // 상승 종목
    const gainers = quotes.filter((q) => q.changeRate > 0);
    // 하락 종목
    const losers = quotes.filter((q) => q.changeRate < 0);

    // 1. MY 종목 요약 카드 (전체 현황)
    if (myStocks.length >= 2) {
      const avgChangeRate =
        quotes.reduce((sum, q) => sum + q.changeRate, 0) / quotes.length;
      const isPositive = avgChangeRate >= 0;

      insights.push({
        // 안정적인 ID (렌더 간 유지)
        id: `dynamic-my-summary-${myStocks.length}`,
        type: "my-summary",
        title: `오늘 MY 종목 평균 수익률: ${isPositive ? "+" : ""}${avgChangeRate.toFixed(2)}%`,
        body: `MY 종목 ${myStocks.length}개 중 상승 ${gainers.length}개, 하락 ${losers.length}개입니다.${
          gainers.length > 0
            ? ` 가장 강한 종목은 ${gainers[0].name}(${gainers[0].changeRate > 0 ? "+" : ""}${gainers[0].changeRate.toFixed(2)}%)입니다.`
            : ""
        }`,
        tags: ["MY"],
        relatedStockCodes: myStocks.map((s) => s.code),
        createdAt: now,
        importance: "high",
        isDynamic: true,
        action: {
          label: "MY 종목 비교하기",
          compareCodes: myStocks.slice(0, 5).map((s) => s.code),
        },
      });
    }

    // 2. 변동성 큰 종목 카드
    if (sortedByChange.length >= 3) {
      const topMovers = sortedByChange.slice(0, 3);
      const moverList = topMovers
        .map(
          (q) =>
            `${q.name}: ${q.changeRate > 0 ? "+" : ""}${q.changeRate.toFixed(2)}%`
        )
        .join("\n");

      insights.push({
        id: `dynamic-top-mover-${topMovers.map(q => q.code).join("-")}`,
        type: "top-mover",
        title: "오늘 MY 종목 중 변동성 TOP 3",
        body: `${moverList}\n\n변동성이 큰 종목들을 차트로 비교해 보세요.`,
        tags: ["MY"],
        relatedStockCodes: topMovers.map((q) => q.code),
        createdAt: now,
        importance: "normal",
        isDynamic: true,
        action: {
          label: "3개 종목 비교하기",
          compareCodes: topMovers.map((q) => q.code),
        },
      });
    }

    // 3. 강세 종목 카드 (상승률 2% 이상인 종목이 있을 때)
    const strongGainers = gainers.filter((q) => q.changeRate >= 2);
    if (strongGainers.length >= 2) {
      insights.push({
        id: `dynamic-strong-gainers-${strongGainers.length}`,
        type: "my-summary",
        title: `MY 종목 ${strongGainers.length}개가 2% 이상 상승 중!`,
        body: strongGainers
          .slice(0, 5)
          .map((q) => `${q.name} +${q.changeRate.toFixed(2)}%`)
          .join(", "),
        tags: ["MY"],
        relatedStockCodes: strongGainers.map((q) => q.code),
        createdAt: now,
        importance: "high",
        isDynamic: true,
        action: {
          label: "강세 종목 비교하기",
          compareCodes: strongGainers.slice(0, 5).map((q) => q.code),
        },
      });
    }

    // 4. 약세 종목 주의 카드 (하락률 3% 이상인 종목이 있을 때)
    const weakStocks = losers.filter((q) => q.changeRate <= -3);
    if (weakStocks.length >= 1) {
      insights.push({
        id: `dynamic-weak-stocks-${weakStocks.length}`,
        type: "top-mover",
        title: `MY 종목 ${weakStocks.length}개가 3% 이상 하락 중`,
        body: `${weakStocks.map((q) => `${q.name} ${q.changeRate.toFixed(2)}%`).join(", ")}. 추세 확인이 필요합니다.`,
        tags: ["MY"],
        relatedStockCodes: weakStocks.map((q) => q.code),
        createdAt: now,
        importance: "normal",
        isDynamic: true,
        action: {
          label: "차트 확인하기",
          compareCodes: weakStocks.slice(0, 5).map((q) => q.code),
        },
      });
    }
  } else {
    // 시세 정보 없이 MY 종목만 있는 경우
    insights.push({
      id: `dynamic-my-basic-${myStocks.length}`,
      type: "my-summary",
      title: `MY 종목 ${myStocks.length}개를 관리 중입니다`,
      body: `${myStocks
        .slice(0, 5)
        .map((s) => s.name)
        .join(", ")}${myStocks.length > 5 ? ` 외 ${myStocks.length - 5}개` : ""}`,
      tags: ["MY"],
      relatedStockCodes: myStocks.map((s) => s.code),
      createdAt: now,
      importance: "normal",
      isDynamic: true,
      action: {
        label: "MY 종목 비교하기",
        compareCodes: myStocks.slice(0, 5).map((s) => s.code),
      },
    });
  }

  return insights;
}

/**
 * 현재 선택 종목 기반 인사이트 생성 (stocks 페이지용)
 */
function generateSelectedStockInsight(
  stock: { code: string; name: string } | null
): Insight | null {
  if (!stock) return null;

  const now = new Date().toISOString();

  return {
    id: `dynamic-selected-${stock.code}`,
    type: "theme-news",
    title: `${stock.name} 관련 최신 동향`,
    body: `${stock.name}(${stock.code})의 최신 뉴스와 시세 동향을 확인해 보세요. 상세 페이지에서 투자자별 매매 동향, 재무제표 등 더 많은 정보를 확인할 수 있습니다.`,
    tags: [],
    relatedStockCodes: [stock.code],
    createdAt: now,
    importance: "normal",
    isDynamic: true,
    action: {
      label: "AI 해설 보기",
      href: buildAiInsightsUrl({ code: stock.code, name: stock.name }),
    },
  };
}

/**
 * 숫자로만 구성된 문자열인지 확인
 */
function isNumericOnly(str: string): boolean {
  return /^\d+$/.test(str);
}

/**
 * 종목 이름 가져오기 (코드 → 회사명 변환 포함)
 * name이 코드인 경우 getStockName으로 변환
 */
function resolveStockName(stock: { code: string; name: string }): string {
  // name이 비어있거나 숫자로만 구성된 경우 → code로 조회
  if (!stock.name || isNumericOnly(stock.name)) {
    return getStockName(stock.code);
  }
  return stock.name;
}

/**
 * 비교 종목 기반 인사이트 생성 (compare 페이지용)
 */
function generateCompareInsight(
  stocks: Array<{ code: string; name: string }>
): Insight | null {
  if (stocks.length < 2) return null;

  const now = new Date().toISOString();

  // 유효한 이름만 필터링 (숫자로만 된 이름 제외)
  const validNames = stocks
    .map((s) => resolveStockName(s))
    .filter((name) => !isNumericOnly(name));

  // 표시할 이름 (최대 3개)
  const displayNames = validNames.slice(0, 3);
  const hiddenCount = validNames.length > 3 ? validNames.length - 3 : 0;

  // 제목 생성: "회사명 · 회사명 · 회사명 외 N개 비교 분석"
  const titleSuffix = hiddenCount > 0 ? ` 외 ${hiddenCount}개` : "";
  const title = displayNames.length > 0
    ? `${displayNames.join(" · ")}${titleSuffix} 비교 분석`
    : `선택 종목 ${stocks.length}개 비교 분석`;

  return {
    id: `dynamic-compare-${stocks.map(s => s.code).join("-")}`,
    type: "my-summary",
    title,
    body: `현재 비교 중인 ${stocks.length}개 종목의 수익률과 핵심 지표를 확인하세요. 인사이트 기능으로 더 깊은 분석이 가능합니다.`,
    tags: [],
    relatedStockCodes: stocks.map((s) => s.code),
    createdAt: now,
    importance: "normal",
    isDynamic: true,
  };
}

/**
 * 인사이트 생성 훅
 *
 * 정적 인사이트 + 동적 인사이트를 결합하여 반환
 */
export function useInsightsGenerator(options: UseInsightsGeneratorOptions = {}) {
  const { myStockQuotes = [], selectedStock = null, compareStocks = [] } = options;

  // MY 종목 store에서 데이터 가져오기
  const myStocks = useMyStocksStore((state) => state.myStocks);

  // 모든 인사이트 결합
  const allInsights = useMemo(() => {
    const dynamicInsights: Insight[] = [];

    // 1. MY 종목 기반 동적 인사이트
    const myInsights = generateMyStockInsights(myStocks, myStockQuotes);
    dynamicInsights.push(...myInsights);

    // 2. 선택 종목 기반 인사이트
    const selectedInsight = generateSelectedStockInsight(selectedStock);
    if (selectedInsight) {
      dynamicInsights.push(selectedInsight);
    }

    // 3. 비교 종목 기반 인사이트
    const compareInsight = generateCompareInsight(compareStocks);
    if (compareInsight) {
      dynamicInsights.push(compareInsight);
    }

    // 정적 + 동적 인사이트 결합
    // 동적 인사이트를 앞에 배치하여 우선 노출
    return [...dynamicInsights, ...STATIC_INSIGHTS];
  }, [myStocks, myStockQuotes, selectedStock, compareStocks]);

  // MY 관련 인사이트만 필터링
  const myRelatedInsights = useMemo(() => {
    return allInsights.filter(
      (insight) =>
        insight.tags.includes("MY") ||
        insight.relatedStockCodes?.some((code) =>
          myStocks.some((s) => s.code === code)
        )
    );
  }, [allInsights, myStocks]);

  // 특정 종목 코드들과 관련된 인사이트 필터링
  const getInsightsByStockCodes = (codes: string[]) => {
    if (!codes.length) return [];
    return allInsights.filter((insight) =>
      insight.relatedStockCodes?.some((code) => codes.includes(code))
    );
  };

  return {
    /** 모든 인사이트 (정적 + 동적) */
    allInsights,
    /** MY 관련 인사이트만 */
    myRelatedInsights,
    /** 특정 종목과 관련된 인사이트 조회 */
    getInsightsByStockCodes,
    /** 정적 인사이트만 */
    staticInsights: STATIC_INSIGHTS,
  };
}
