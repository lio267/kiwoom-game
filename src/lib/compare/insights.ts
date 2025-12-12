/**
 * 수익률 비교 인사이트 생성 모듈
 *
 * 순수 TypeScript 계산 로직 + 문자열 템플릿으로 인사이트 문구를 생성합니다.
 * 외부 AI/LLM API 호출 없이 동작합니다.
 */

import type { CompareStockResponse } from "@/types";

// ============================================================================
// 타입 정의
// ============================================================================

export type InsightType =
  | "return"
  | "volatility"
  | "momentum"
  | "correlation"
  | "relative"
  | "misc";

/** 인사이트 세부 카테고리 (요약문 생성용) */
export type InsightCategory =
  | "bestReturn"
  | "worstReturn"
  | "highVolatility"
  | "lowVolatility"
  | "momentumShift"
  | "correlation";

export interface PerformanceInsight {
  id: string;
  type: InsightType;
  /** 인사이트 세부 카테고리 */
  category?: InsightCategory;
  /** 한 줄 요약 (굵게 표시) */
  title: string;
  /** 차트에서 관찰된 사실/해석 (데이터 기반) */
  explanation: string;
  /** 실제 투자에서 어떻게 활용할 수 있는지 */
  howToUse: string;
  /** 관련 종목 코드 목록 */
  stockCodes: string[];
  /** 관련 종목명 목록 */
  stockNames: string[];
}

export interface StockSeries {
  code: string;
  name: string;
  /** 선택된 기간 동안 일자별 수익률 % (0 = 기준일) */
  values: number[];
  /** 동일 길이의 날짜 문자열 배열 */
  dates: string[];
}

interface GenerateInsightsOptions {
  periodLabel?: string;
}

// ============================================================================
// 문자열 템플릿 (나중에 LLM API로 교체 가능)
// ============================================================================

const TEMPLATES = {
  topReturn: {
    title: (name: string, period: string) =>
      `${period} 동안 ${name}가 가장 높은 수익률을 기록했습니다.`,
    explanation: (name: string, returnPct: string, diff: string) =>
      `${name}는 동일 기간 ${returnPct}의 누적 수익률을 보여 다른 종목 대비 ${diff}p 이상 높은 상대적 강세 흐름을 보였습니다.`,
    howToUse: (name: string) =>
      `단기 모멘텀을 중시한다면 ${name} 비중을 늘리는 것을 고려할 수 있고, 이미 보유 중이라면 추세가 꺾이기 전까지 보유 전략을 생각해 볼 수 있습니다.`,
  },
  bottomReturn: {
    title: (name: string, period: string) =>
      `${period} 동안 ${name}가 가장 부진한 수익률을 기록했습니다.`,
    explanation: (name: string, returnPct: string, diff: string) =>
      `${name}는 동일 기간 ${returnPct}의 누적 수익률로, 가장 좋은 종목 대비 ${diff}p 뒤처진 흐름을 보였습니다.`,
    howToUse: (name: string) =>
      `${name}의 부진이 일시적인지, 구조적인 문제인지 추가 분석이 필요합니다. 저가 매수 기회인지 판단하려면 펀더멘털을 함께 살펴보세요.`,
  },
  highVolatility: {
    title: (name: string) => `${name}가 가장 큰 변동성을 보였습니다.`,
    explanation: (name: string, stdDev: string) =>
      `${name}는 일별 수익률 변동이 가장 컸습니다 (표준편차 ${stdDev}%). 상승/하락 폭이 커서 단기간에 큰 수익 또는 손실이 발생할 수 있습니다.`,
    howToUse: (name: string) =>
      `리스크 감내 성향이 높은 투자자라면 ${name}에서 단기 매매 기회를 찾을 수 있지만, 안정적인 투자를 원한다면 비중 조절이 필요합니다.`,
  },
  lowVolatility: {
    title: (name: string) => `${name}가 가장 안정적인 흐름을 보였습니다.`,
    explanation: (name: string, stdDev: string) =>
      `${name}는 일별 변동 폭이 가장 작았습니다 (표준편차 ${stdDev}%). 상대적으로 안정적인 주가 흐름을 유지했습니다.`,
    howToUse: (name: string) =>
      `안정적인 수익을 선호한다면 ${name} 비중을 높이는 전략을 고려해 볼 수 있습니다. 다만, 변동성이 낮다고 반드시 수익률이 좋은 건 아니므로 함께 확인하세요.`,
  },
  momentumUp: {
    title: (name: string) => `최근 ${name}의 상승 모멘텀이 강해지고 있습니다.`,
    explanation: (name: string, recentPct: string, prevPct: string) =>
      `${name}는 최근 구간에서 ${recentPct}% 상승하며, 이전 구간(${prevPct}%) 대비 기울기가 가팔라졌습니다. 상승 추세가 강화되는 신호일 수 있습니다.`,
    howToUse: (name: string) =>
      `추세 추종 관점에서 ${name}는 단기 매수 타이밍으로 고려해 볼 수 있습니다. 다만, 과열 여부도 함께 체크하세요.`,
  },
  momentumDown: {
    title: (name: string) => `최근 ${name}의 상승 모멘텀이 둔화되고 있습니다.`,
    explanation: (name: string, recentPct: string, prevPct: string) =>
      `${name}는 최근 구간에서 ${recentPct}% 변동으로, 이전 구간(${prevPct}%) 대비 기울기가 완만해졌거나 하락 전환했습니다.`,
    howToUse: (name: string) =>
      `${name} 보유 중이라면 추세 약화에 주의하고, 분할 매도나 손절 라인 설정을 고려해 볼 수 있습니다.`,
  },
  highCorrelation: {
    title: (name1: string, name2: string) =>
      `${name1}와 ${name2}는 매우 유사하게 움직였습니다.`,
    explanation: (name1: string, name2: string, corr: string) =>
      `두 종목의 상관계수는 ${corr}로, 거의 같은 방향으로 움직이는 경향을 보였습니다. 같은 섹터이거나 유사한 테마에 속할 가능성이 높습니다.`,
    howToUse: (name1: string, name2: string) =>
      `${name1}와 ${name2}를 함께 보유하면 분산 효과가 제한적입니다. 포트폴리오 다각화를 원한다면 다른 섹터 종목을 추가하는 것이 좋습니다.`,
  },
  lowCorrelation: {
    title: (name1: string, name2: string) =>
      `${name1}와 ${name2}는 서로 다른 흐름을 보였습니다.`,
    explanation: (name1: string, name2: string, corr: string) =>
      `두 종목의 상관계수는 ${corr}로, 움직임의 방향성이 상이했습니다. 서로 다른 요인에 의해 주가가 움직일 가능성이 있습니다.`,
    howToUse: (name1: string, name2: string) =>
      `${name1}와 ${name2}를 함께 보유하면 분산 투자 효과를 기대할 수 있습니다. 한 종목이 하락할 때 다른 종목이 버텨주는 역할을 할 수 있어요.`,
  },
  recentStrong: {
    title: (name: string, days: number) =>
      `최근 ${days}일 기준, ${name}가 가장 강세입니다.`,
    explanation: (name: string, recentPct: string, days: number) =>
      `최근 ${days}일 동안 ${name}는 ${recentPct}%의 수익률을 기록하며 선택된 종목 중 가장 좋은 성과를 보였습니다.`,
    howToUse: (name: string) =>
      `단기 모멘텀이 강한 ${name}는 추가 상승 여력이 있을 수 있지만, 이미 많이 오른 상태라면 조정 가능성도 염두에 두세요.`,
  },
  recentWeak: {
    title: (name: string, days: number) =>
      `최근 ${days}일 기준, ${name}가 가장 부진합니다.`,
    explanation: (name: string, recentPct: string, days: number) =>
      `최근 ${days}일 동안 ${name}는 ${recentPct}%의 수익률로 선택된 종목 중 가장 뒤처졌습니다.`,
    howToUse: (name: string) =>
      `${name}의 단기 부진이 '뒤늦은 따라가기' 기회인지, 구조적 약점인지 추가 분석이 필요합니다. 섹터 전체가 좋다면 반등 가능성을 검토해 보세요.`,
  },
};

// ============================================================================
// 헬퍼 함수
// ============================================================================

/** 배열의 표준편차 계산 */
function calculateStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map((v) => (v - mean) ** 2);
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(variance);
}

/** 일별 변화량 배열 생성 */
function calculateDailyChanges(values: number[]): number[] {
  const changes: number[] = [];
  for (let i = 1; i < values.length; i++) {
    changes.push(values[i] - values[i - 1]);
  }
  return changes;
}

/** 피어슨 상관계수 계산 */
function calculateCorrelation(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length < 2) return 0;

  const n = a.length;
  const meanA = a.reduce((s, v) => s + v, 0) / n;
  const meanB = b.reduce((s, v) => s + v, 0) / n;

  let numerator = 0;
  let denomA = 0;
  let denomB = 0;

  for (let i = 0; i < n; i++) {
    const diffA = a[i] - meanA;
    const diffB = b[i] - meanB;
    numerator += diffA * diffB;
    denomA += diffA * diffA;
    denomB += diffB * diffB;
  }

  const denom = Math.sqrt(denomA * denomB);
  return denom === 0 ? 0 : numerator / denom;
}

/** 숫자를 소수점 자리수로 포맷 */
function fmt(value: number, decimals = 2): string {
  const sign = value >= 0 ? "+" : "";
  return sign + value.toFixed(decimals);
}

/** CompareStockResponse를 StockSeries로 변환 */
function toStockSeries(stock: CompareStockResponse): StockSeries {
  return {
    code: stock.code,
    name: stock.name,
    values: stock.history.map((h) => h.percent),
    dates: stock.history.map((h) => h.date),
  };
}

// ============================================================================
// 메인 인사이트 생성 함수
// ============================================================================

export function generatePerformanceInsights(
  stocks: CompareStockResponse[],
  opts?: GenerateInsightsOptions
): PerformanceInsight[] {
  // 종목이 2개 미만이면 빈 배열 반환
  if (stocks.length < 2) {
    return [];
  }

  const series = stocks.map(toStockSeries);
  const periodLabel = opts?.periodLabel ?? "선택 기간";
  const insights: PerformanceInsight[] = [];

  // 1. 최종 누적 수익률 비교
  const finalReturns = series.map((s) => ({
    ...s,
    finalReturn: s.values.length > 0 ? s.values[s.values.length - 1] : 0,
  }));
  const sortedByReturn = [...finalReturns].sort(
    (a, b) => b.finalReturn - a.finalReturn
  );
  const top = sortedByReturn[0];
  const bottom = sortedByReturn[sortedByReturn.length - 1];
  const returnDiff = Math.abs(top.finalReturn - bottom.finalReturn);

  if (returnDiff > 0.5) {
    // 의미 있는 차이가 있을 때만
    insights.push({
      id: "top-return",
      type: "return",
      category: "bestReturn",
      title: TEMPLATES.topReturn.title(top.name, periodLabel),
      explanation: TEMPLATES.topReturn.explanation(
        top.name,
        fmt(top.finalReturn) + "%",
        returnDiff.toFixed(1)
      ),
      howToUse: TEMPLATES.topReturn.howToUse(top.name),
      stockCodes: [top.code],
      stockNames: [top.name],
    });

    if (sortedByReturn.length > 2) {
      insights.push({
        id: "bottom-return",
        type: "return",
        category: "worstReturn",
        title: TEMPLATES.bottomReturn.title(bottom.name, periodLabel),
        explanation: TEMPLATES.bottomReturn.explanation(
          bottom.name,
          fmt(bottom.finalReturn) + "%",
          returnDiff.toFixed(1)
        ),
        howToUse: TEMPLATES.bottomReturn.howToUse(bottom.name),
        stockCodes: [bottom.code],
        stockNames: [bottom.name],
      });
    }
  }

  // 2. 변동성 비교
  const volatilities = series.map((s) => ({
    ...s,
    stdDev: calculateStdDev(calculateDailyChanges(s.values)),
  }));
  const sortedByVolatility = [...volatilities].sort(
    (a, b) => b.stdDev - a.stdDev
  );
  const highVol = sortedByVolatility[0];
  const lowVol = sortedByVolatility[sortedByVolatility.length - 1];

  if (highVol.stdDev > 0.3 && highVol.stdDev - lowVol.stdDev > 0.2) {
    insights.push({
      id: "high-volatility",
      type: "volatility",
      category: "highVolatility",
      title: TEMPLATES.highVolatility.title(highVol.name),
      explanation: TEMPLATES.highVolatility.explanation(
        highVol.name,
        highVol.stdDev.toFixed(2)
      ),
      howToUse: TEMPLATES.highVolatility.howToUse(highVol.name),
      stockCodes: [highVol.code],
      stockNames: [highVol.name],
    });

    insights.push({
      id: "low-volatility",
      type: "volatility",
      category: "lowVolatility",
      title: TEMPLATES.lowVolatility.title(lowVol.name),
      explanation: TEMPLATES.lowVolatility.explanation(
        lowVol.name,
        lowVol.stdDev.toFixed(2)
      ),
      howToUse: TEMPLATES.lowVolatility.howToUse(lowVol.name),
      stockCodes: [lowVol.code],
      stockNames: [lowVol.name],
    });
  }

  // 3. 모멘텀 전환 시점 (최근 N일 vs 이전 N일)
  const momentumWindowSize = Math.min(7, Math.floor(series[0].values.length / 3));
  if (momentumWindowSize >= 3) {
    const momentumData = series.map((s) => {
      const len = s.values.length;
      const recentStart = len - momentumWindowSize;
      const prevStart = recentStart - momentumWindowSize;

      if (prevStart < 0) {
        return { ...s, recentChange: 0, prevChange: 0, momentumDiff: 0 };
      }

      const recentChange = s.values[len - 1] - s.values[recentStart];
      const prevChange = s.values[recentStart] - s.values[prevStart];
      const momentumDiff = recentChange - prevChange;

      return { ...s, recentChange, prevChange, momentumDiff };
    });

    const sortedByMomentum = [...momentumData].sort(
      (a, b) => b.momentumDiff - a.momentumDiff
    );
    const strongMomentum = sortedByMomentum[0];
    const weakMomentum = sortedByMomentum[sortedByMomentum.length - 1];

    if (strongMomentum.momentumDiff > 1.5) {
      insights.push({
        id: "momentum-up",
        type: "momentum",
        category: "momentumShift",
        title: TEMPLATES.momentumUp.title(strongMomentum.name),
        explanation: TEMPLATES.momentumUp.explanation(
          strongMomentum.name,
          fmt(strongMomentum.recentChange),
          fmt(strongMomentum.prevChange)
        ),
        howToUse: TEMPLATES.momentumUp.howToUse(strongMomentum.name),
        stockCodes: [strongMomentum.code],
        stockNames: [strongMomentum.name],
      });
    }

    if (weakMomentum.momentumDiff < -1.5) {
      insights.push({
        id: "momentum-down",
        type: "momentum",
        category: "momentumShift",
        title: TEMPLATES.momentumDown.title(weakMomentum.name),
        explanation: TEMPLATES.momentumDown.explanation(
          weakMomentum.name,
          fmt(weakMomentum.recentChange),
          fmt(weakMomentum.prevChange)
        ),
        howToUse: TEMPLATES.momentumDown.howToUse(weakMomentum.name),
        stockCodes: [weakMomentum.code],
        stockNames: [weakMomentum.name],
      });
    }
  }

  // 4. 상관관계 분석 (종목이 2개 이상일 때)
  if (series.length >= 2) {
    const correlations: {
      s1: StockSeries;
      s2: StockSeries;
      corr: number;
    }[] = [];

    for (let i = 0; i < series.length; i++) {
      for (let j = i + 1; j < series.length; j++) {
        const minLen = Math.min(series[i].values.length, series[j].values.length);
        const corr = calculateCorrelation(
          series[i].values.slice(0, minLen),
          series[j].values.slice(0, minLen)
        );
        correlations.push({ s1: series[i], s2: series[j], corr });
      }
    }

    const sortedCorr = [...correlations].sort((a, b) => b.corr - a.corr);
    const highCorr = sortedCorr[0];
    const lowCorr = sortedCorr[sortedCorr.length - 1];

    if (highCorr && highCorr.corr > 0.7) {
      insights.push({
        id: "high-correlation",
        type: "correlation",
        category: "correlation",
        title: TEMPLATES.highCorrelation.title(highCorr.s1.name, highCorr.s2.name),
        explanation: TEMPLATES.highCorrelation.explanation(
          highCorr.s1.name,
          highCorr.s2.name,
          highCorr.corr.toFixed(2)
        ),
        howToUse: TEMPLATES.highCorrelation.howToUse(
          highCorr.s1.name,
          highCorr.s2.name
        ),
        stockCodes: [highCorr.s1.code, highCorr.s2.code],
        stockNames: [highCorr.s1.name, highCorr.s2.name],
      });
    }

    if (lowCorr && lowCorr.corr < 0.3 && correlations.length > 1) {
      insights.push({
        id: "low-correlation",
        type: "correlation",
        category: "correlation",
        title: TEMPLATES.lowCorrelation.title(lowCorr.s1.name, lowCorr.s2.name),
        explanation: TEMPLATES.lowCorrelation.explanation(
          lowCorr.s1.name,
          lowCorr.s2.name,
          lowCorr.corr.toFixed(2)
        ),
        howToUse: TEMPLATES.lowCorrelation.howToUse(
          lowCorr.s1.name,
          lowCorr.s2.name
        ),
        stockCodes: [lowCorr.s1.code, lowCorr.s2.code],
        stockNames: [lowCorr.s1.name, lowCorr.s2.name],
      });
    }
  }

  // 5. 상대적 강/약세 (최근 10일 기준)
  const recentDays = Math.min(10, Math.floor(series[0].values.length / 2));
  if (recentDays >= 5) {
    const recentPerformance = series.map((s) => {
      const len = s.values.length;
      const start = len - recentDays;
      const recentReturn = s.values[len - 1] - s.values[start];
      return { ...s, recentReturn };
    });

    const sortedRecent = [...recentPerformance].sort(
      (a, b) => b.recentReturn - a.recentReturn
    );
    const recentStrong = sortedRecent[0];
    const recentWeak = sortedRecent[sortedRecent.length - 1];
    const recentDiff = recentStrong.recentReturn - recentWeak.recentReturn;

    if (recentDiff > 2 && sortedRecent.length > 2) {
      insights.push({
        id: "recent-strong",
        type: "relative",
        category: "bestReturn",
        title: TEMPLATES.recentStrong.title(recentStrong.name, recentDays),
        explanation: TEMPLATES.recentStrong.explanation(
          recentStrong.name,
          fmt(recentStrong.recentReturn),
          recentDays
        ),
        howToUse: TEMPLATES.recentStrong.howToUse(recentStrong.name),
        stockCodes: [recentStrong.code],
        stockNames: [recentStrong.name],
      });

      insights.push({
        id: "recent-weak",
        type: "relative",
        category: "worstReturn",
        title: TEMPLATES.recentWeak.title(recentWeak.name, recentDays),
        explanation: TEMPLATES.recentWeak.explanation(
          recentWeak.name,
          fmt(recentWeak.recentReturn),
          recentDays
        ),
        howToUse: TEMPLATES.recentWeak.howToUse(recentWeak.name),
        stockCodes: [recentWeak.code],
        stockNames: [recentWeak.name],
      });
    }
  }

  // 최대 8개로 제한
  return insights.slice(0, 8);
}

// ============================================================================
// 그룹핑 및 요약 헬퍼 함수
// ============================================================================

/** 종목 코드별로 인사이트를 그룹핑 */
export type GroupedInsights = Record<string, PerformanceInsight[]>;

export interface StockInsightGroup {
  code: string;
  name: string;
  insights: PerformanceInsight[];
  summary: string;
}

/** 인사이트 카테고리별 요약 레이블 */
const CATEGORY_SUMMARY_LABELS: Record<InsightCategory, string> = {
  bestReturn: "단기 강세",
  worstReturn: "부진 흐름",
  highVolatility: "높은 변동성",
  lowVolatility: "안정 흐름",
  momentumShift: "모멘텀 변화",
  correlation: "유사 흐름",
};

/**
 * 인사이트를 종목 코드별로 그룹핑하는 헬퍼 함수
 */
export function groupInsightsByStock(
  insights: PerformanceInsight[]
): GroupedInsights {
  const grouped: GroupedInsights = {};

  for (const insight of insights) {
    for (const code of insight.stockCodes) {
      if (!grouped[code]) {
        grouped[code] = [];
      }
      grouped[code].push(insight);
    }
  }

  return grouped;
}

/**
 * 그룹핑된 인사이트에서 종목별 요약문 생성
 */
export function generateStockSummary(insights: PerformanceInsight[]): string {
  const categories = new Set<InsightCategory>();

  for (const insight of insights) {
    if (insight.category) {
      categories.add(insight.category);
    }
  }

  const labels = Array.from(categories)
    .map((cat) => CATEGORY_SUMMARY_LABELS[cat])
    .filter(Boolean);

  if (labels.length === 0) {
    return "분석 결과가 있습니다.";
  }

  return labels.join(", ");
}

/**
 * 인사이트를 종목별 그룹 배열로 변환
 */
export function getStockInsightGroups(
  insights: PerformanceInsight[]
): StockInsightGroup[] {
  const grouped = groupInsightsByStock(insights);
  const groups: StockInsightGroup[] = [];

  for (const [code, stockInsights] of Object.entries(grouped)) {
    // 첫 번째 인사이트에서 종목명 추출
    const name = stockInsights[0]?.stockNames.find((n, i) =>
      stockInsights[0]?.stockCodes[i] === code
    ) ?? code;

    groups.push({
      code,
      name,
      insights: stockInsights,
      summary: generateStockSummary(stockInsights),
    });
  }

  // 인사이트 개수가 많은 순으로 정렬
  return groups.sort((a, b) => b.insights.length - a.insights.length);
}

// 기간 레이블 매핑
export const PERIOD_LABELS: Record<string, string> = {
  "1W": "1주일",
  "1M": "1개월",
  "3M": "3개월",
  "6M": "6개월",
};
