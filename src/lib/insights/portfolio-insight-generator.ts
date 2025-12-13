/**
 * MY 종목 종합 인사이트 생성 로직
 * - 초보자 친화적 버전
 * - PER, PBR, ROE 기반 포트폴리오 분석
 * - 참고용 분석 (투자 추천 아님)
 */

export type StockMetricsInput = {
  code: string;
  name: string;
  per: number | null;
  pbr: number | null;
  roe: number | null;
  sector?: string;
};

export type PortfolioSignal = "긍정" | "중립" | "주의";

export type GlossaryItem = {
  term: string;
  definition: string;
};

/**
 * 종목 역할 분류
 */
export type StockRole = "수익형" | "성장기대" | "균형형" | "관찰필요";

export type StockRoleConfig = {
  emoji: string;
  label: string;
  color: string;
};

export const STOCK_ROLE_CONFIG: Record<StockRole, StockRoleConfig> = {
  수익형: { emoji: "💰", label: "수익형 종목", color: "emerald" },
  성장기대: { emoji: "🚀", label: "성장 기대 종목", color: "violet" },
  균형형: { emoji: "⚖️", label: "균형형 종목", color: "blue" },
  관찰필요: { emoji: "🌱", label: "관찰 필요 종목", color: "amber" },
};

/**
 * 개별 종목 해석 가이드
 */
export type StockGuide = {
  code: string;
  name: string;
  role: StockRole;
  interpretation: string;
  metrics: {
    per: string | null;
    pbr: string | null;
    roe: string | null;
  };
};

export type PortfolioInsight = {
  // 기본 정보
  stockCount: number;
  dataReadyCount: number; // 데이터 준비된 종목 수
  signal: PortfolioSignal;

  // 종목별 해석 가이드
  stockGuides: StockGuide[];

  // 초보자용 콘텐츠
  beginnerSummary: string[]; // 10초 요약 (2~3줄)
  beginnerReasons: string[]; // 왜 이런 신호? (최대 3개)
  beginnerChecklist: string[]; // 다음에 같이 보면 좋은 것 (최대 4개)
  glossary: GlossaryItem[]; // 용어 사전 (고정 3개)

  // 고급 분석 (접기 처리용)
  advancedAnalysis: {
    perAnalysis: string;
    pbrAnalysis: string;
    roeAnalysis: string;
    sectorAnalysis: string;
  };

  // 레거시 호환 (추후 제거 가능)
  summary: string;
  signalReason: string;
  hasEarlyStageStocks: boolean;
};

/**
 * 고정 용어 사전
 */
export const GLOSSARY: GlossaryItem[] = [
  { term: "PER", definition: "이익 대비 가격이 비싼지 (낮을수록 저렴)" },
  { term: "PBR", definition: "회사 자산 대비 가격이 비싼지 (1배 미만이면 저평가)" },
  { term: "ROE", definition: "회사의 돈 버는 효율 (높을수록 수익성 좋음)" },
];

/**
 * 초보자 체크리스트 (고정)
 */
const BEGINNER_CHECKLIST = [
  "최근 1개월 수익률이 과열인지 확인하기",
  "외국인·기관이 같은 방향으로 움직이는지 보기",
  "실적(매출/영업이익)이 증가 추세인지 확인하기",
  "거래량이 갑자기 늘어난 날이 있었는지 체크하기",
];

/**
 * 고정 면책 문구
 */
export const PORTFOLIO_INSIGHT_DISCLAIMER =
  "이 내용은 참고용 요약이며, 투자 판단이나 권유가 아닙니다.";

// ─────────────────────────────────────────────
// 내부 분류 함수
// ─────────────────────────────────────────────

function classifyPER(per: number | null): "low" | "mid" | "high" | "unknown" {
  if (per === null || per === 0 || !Number.isFinite(per)) return "unknown";
  if (per < 10) return "low";
  if (per <= 20) return "mid";
  return "high";
}

function classifyPBR(pbr: number | null): "undervalue" | "fair" | "premium" | "unknown" {
  if (pbr === null || pbr === 0 || !Number.isFinite(pbr)) return "unknown";
  if (pbr < 1) return "undervalue";
  if (pbr <= 2) return "fair";
  return "premium";
}

function classifyROE(roe: number | null): "high" | "mid" | "low" | "unknown" {
  if (roe === null || !Number.isFinite(roe)) return "unknown";
  if (roe >= 15) return "high";
  if (roe >= 8) return "mid";
  return "low";
}

/**
 * 통계 계산
 */
function calculateStats(stocks: StockMetricsInput[]) {
  const perClasses = stocks.map((s) => classifyPER(s.per));
  const pbrClasses = stocks.map((s) => classifyPBR(s.pbr));
  const roeClasses = stocks.map((s) => classifyROE(s.roe));

  const perValues = stocks.filter((s) => s.per !== null && Number.isFinite(s.per)).map((s) => s.per!);
  const pbrValues = stocks.filter((s) => s.pbr !== null && Number.isFinite(s.pbr)).map((s) => s.pbr!);
  const roeValues = stocks.filter((s) => s.roe !== null && Number.isFinite(s.roe)).map((s) => s.roe!);

  // 데이터 준비 중 종목 (모든 지표가 없거나 0)
  const dataNotReady = stocks.filter(
    (s) =>
      (s.per === null || s.per === 0) &&
      (s.pbr === null || s.pbr === 0) &&
      (s.roe === null || !Number.isFinite(s.roe))
  ).length;

  return {
    total: stocks.length,
    dataReady: stocks.length - dataNotReady,
    dataNotReady,
    // PER
    perAvg: perValues.length > 0 ? perValues.reduce((a, b) => a + b, 0) / perValues.length : null,
    perLow: perClasses.filter((c) => c === "low").length,
    perMid: perClasses.filter((c) => c === "mid").length,
    perHigh: perClasses.filter((c) => c === "high").length,
    perUnknown: perClasses.filter((c) => c === "unknown").length,
    // PBR
    pbrAvg: pbrValues.length > 0 ? pbrValues.reduce((a, b) => a + b, 0) / pbrValues.length : null,
    pbrUndervalue: pbrClasses.filter((c) => c === "undervalue").length,
    pbrFair: pbrClasses.filter((c) => c === "fair").length,
    pbrPremium: pbrClasses.filter((c) => c === "premium").length,
    pbrUnknown: pbrClasses.filter((c) => c === "unknown").length,
    // ROE
    roeAvg: roeValues.length > 0 ? roeValues.reduce((a, b) => a + b, 0) / roeValues.length : null,
    roeHigh: roeClasses.filter((c) => c === "high").length,
    roeMid: roeClasses.filter((c) => c === "mid").length,
    roeLow: roeClasses.filter((c) => c === "low").length,
    roeUnknown: roeClasses.filter((c) => c === "unknown").length,
  };
}

// ─────────────────────────────────────────────
// 신호 계산 (초보자 톤)
// ─────────────────────────────────────────────

function calculateSignal(stats: ReturnType<typeof calculateStats>): PortfolioSignal {
  if (stats.dataReady === 0) return "중립";

  const roeHighRatio = stats.roeHigh / stats.total;
  const roeLowRatio = stats.roeLow / stats.total;
  const pbrFavorableRatio = (stats.pbrUndervalue + stats.pbrFair) / stats.total;
  const pbrPremiumRatio = stats.pbrPremium / stats.total;
  const perHighRatio = stats.perHigh / stats.total;

  // 긍정: ROE 좋고 + PBR 적정/저평가
  if (roeHighRatio >= 0.4 && pbrFavorableRatio >= 0.5) {
    return "긍정";
  }

  // 주의: 고PER이 많거나 (PBR 비싸고 + ROE 낮음)
  if (perHighRatio >= 0.5) return "주의";
  if (pbrPremiumRatio >= 0.4 && roeLowRatio >= 0.4) return "주의";

  return "중립";
}

// ─────────────────────────────────────────────
// 초보자용 10초 요약 생성
// ─────────────────────────────────────────────

function generateBeginnerSummary(stats: ReturnType<typeof calculateStats>): string[] {
  const lines: string[] = [];

  // 1) 가격 수준 (PER 기반)
  if (stats.perUnknown === stats.total) {
    lines.push("가격 수준(PER)은 아직 데이터 준비 중이에요.");
  } else {
    const perLowMid = stats.perLow + stats.perMid;
    const perHighRatio = stats.perHigh / (stats.total - stats.perUnknown);

    if (perHighRatio >= 0.5) {
      lines.push("지금 MY 종목은 '가격이 비싼 편' 종목이 많아요.");
    } else if (perLowMid >= stats.perHigh) {
      lines.push("지금 MY 종목은 '가격이 보통이거나 싼 편' 종목이 많아요.");
    } else {
      lines.push("가격 수준이 다양하게 섞여 있어요.");
    }
  }

  // 2) 수익성 (ROE 기반)
  if (stats.roeUnknown === stats.total) {
    lines.push("수익성(ROE) 데이터는 준비 중이에요.");
  } else {
    if (stats.roeHigh > 0) {
      lines.push(`수익성(ROE)이 좋은 종목이 ${stats.roeHigh}개 포함되어 있어요.`);
    } else if (stats.roeMid > 0) {
      lines.push("수익성은 보통 수준의 종목들이에요.");
    } else {
      lines.push("수익성 개선이 필요한 종목들이 많아요.");
    }
  }

  // 3) 데이터 준비 중 종목
  if (stats.dataNotReady > 0) {
    lines.push(`${stats.dataNotReady}개 종목은 데이터 준비 중이에요.`);
  }

  return lines.slice(0, 3);
}

// ─────────────────────────────────────────────
// 초보자용 신호 이유 생성
// ─────────────────────────────────────────────

function generateBeginnerReasons(stats: ReturnType<typeof calculateStats>): string[] {
  const reasons: string[] = [];

  // PER 관련
  if (stats.perUnknown < stats.total) {
    if (stats.perLow > 0 || stats.perMid > 0) {
      const count = stats.perLow + stats.perMid;
      reasons.push(`PER: 이익 대비 가격이 적당한 종목이 ${count}개예요.`);
    } else if (stats.perHigh > 0) {
      reasons.push(`PER: 이익 대비 가격이 높은 종목이 ${stats.perHigh}개예요.`);
    }
  }

  // PBR 관련
  if (stats.pbrUnknown < stats.total) {
    if (stats.pbrUndervalue > 0) {
      reasons.push(`PBR: 자산 대비 저평가된 종목이 ${stats.pbrUndervalue}개예요.`);
    } else if (stats.pbrFair > 0) {
      reasons.push(`PBR: 자산 대비 적정 가격인 종목이 ${stats.pbrFair}개예요.`);
    } else if (stats.pbrPremium > 0) {
      reasons.push(`PBR: 자산 대비 비싼 종목이 ${stats.pbrPremium}개예요.`);
    }
  }

  // ROE 관련
  if (stats.roeUnknown < stats.total) {
    if (stats.roeHigh > 0) {
      reasons.push(`ROE: 돈 버는 효율이 좋은 종목이 ${stats.roeHigh}개예요.`);
    } else if (stats.roeMid > 0) {
      reasons.push(`ROE: 돈 버는 효율이 보통인 종목이 ${stats.roeMid}개예요.`);
    } else if (stats.roeLow > 0) {
      reasons.push(`ROE: 수익성 개선이 필요한 종목이 ${stats.roeLow}개예요.`);
    }
  }

  // 데이터 준비 중인 경우 추가
  if (stats.dataNotReady > 0 && reasons.length < 3) {
    reasons.push(`${stats.dataNotReady}개 종목은 상장 초기라 지표가 없을 수 있어요.`);
  }

  return reasons.slice(0, 3);
}

// ─────────────────────────────────────────────
// 고급 분석 (기존 형식 유지)
// ─────────────────────────────────────────────

function generatePERAnalysis(stats: ReturnType<typeof calculateStats>): string {
  if (stats.perUnknown === stats.total) {
    return "PER 데이터 준비 중입니다.";
  }

  const parts: string[] = [];
  if (stats.perLow > 0) parts.push(`${stats.perLow}개 저PER(10배 미만)`);
  if (stats.perMid > 0) parts.push(`${stats.perMid}개 적정PER(10~20배)`);
  if (stats.perHigh > 0) parts.push(`${stats.perHigh}개 고PER(20배 이상)`);

  const avg = stats.perAvg ? `평균 ${stats.perAvg.toFixed(1)}배` : "";
  return [avg, parts.join(", ")].filter(Boolean).join(" / ");
}

function generatePBRAnalysis(stats: ReturnType<typeof calculateStats>): string {
  if (stats.pbrUnknown === stats.total) {
    return "PBR 데이터 준비 중입니다.";
  }

  const parts: string[] = [];
  if (stats.pbrUndervalue > 0) parts.push(`${stats.pbrUndervalue}개 저평가(1배 미만)`);
  if (stats.pbrFair > 0) parts.push(`${stats.pbrFair}개 적정(1~2배)`);
  if (stats.pbrPremium > 0) parts.push(`${stats.pbrPremium}개 프리미엄(2배 초과)`);

  const avg = stats.pbrAvg ? `평균 ${stats.pbrAvg.toFixed(2)}배` : "";
  return [avg, parts.join(", ")].filter(Boolean).join(" / ");
}

function generateROEAnalysis(stats: ReturnType<typeof calculateStats>): string {
  if (stats.roeUnknown === stats.total) {
    return "ROE 데이터 준비 중입니다.";
  }

  const parts: string[] = [];
  if (stats.roeHigh > 0) parts.push(`${stats.roeHigh}개 우수(15% 이상)`);
  if (stats.roeMid > 0) parts.push(`${stats.roeMid}개 양호(8~15%)`);
  if (stats.roeLow > 0) parts.push(`${stats.roeLow}개 개선필요(8% 미만)`);

  const avg = stats.roeAvg ? `평균 ${stats.roeAvg.toFixed(1)}%` : "";
  return [avg, parts.join(", ")].filter(Boolean).join(" / ");
}

function generateSectorAnalysis(stocks: StockMetricsInput[]): string {
  const sectors = stocks.map((s) => s.sector).filter(Boolean) as string[];
  if (sectors.length === 0) return "업종 정보 없음";

  const unique = [...new Set(sectors)];
  if (unique.length === 1) return `${unique[0]} 업종 집중`;
  return `${unique.length}개 업종 분산`;
}

// ─────────────────────────────────────────────
// 종목별 분류 및 해석 생성
// ─────────────────────────────────────────────

/**
 * 개별 종목 역할 분류
 * - 수익형: ROE 높고 + PBR/PER 적당
 * - 성장기대: PER/PBR 높음 (미래 기대 반영)
 * - 균형형: 모든 지표가 무난한 범위
 * - 관찰필요: 데이터 부족 또는 극단적 수치
 */
function classifyStockRole(stock: StockMetricsInput): StockRole {
  const perClass = classifyPER(stock.per);
  const pbrClass = classifyPBR(stock.pbr);
  const roeClass = classifyROE(stock.roe);

  // 데이터 부족: PER, PBR 모두 없음
  if (perClass === "unknown" && pbrClass === "unknown") {
    return "관찰필요";
  }

  // 극단적 고PER (100배 이상): 성장 기대
  if (stock.per !== null && stock.per > 100) {
    return "성장기대";
  }

  // 수익형: ROE 높고 + PBR이 프리미엄이 아닌 경우
  if (roeClass === "high" && pbrClass !== "premium") {
    return "수익형";
  }

  // 수익형: ROE 높고 + PER이 적당한 경우
  if (roeClass === "high" && (perClass === "low" || perClass === "mid")) {
    return "수익형";
  }

  // 성장기대: PER 또는 PBR이 높은 경우
  if (perClass === "high" || pbrClass === "premium") {
    // ROE도 높으면 성장+수익 혼합 → 성장기대로 분류
    return "성장기대";
  }

  // 균형형: 나머지
  if (perClass !== "unknown" || pbrClass !== "unknown") {
    return "균형형";
  }

  return "관찰필요";
}

/**
 * 지표 값을 읽기 쉬운 문자열로 변환
 */
function formatMetricValue(
  value: number | null,
  type: "per" | "pbr" | "roe"
): string | null {
  if (value === null || !Number.isFinite(value) || value === 0) {
    return null;
  }

  switch (type) {
    case "per":
      return `${value.toFixed(1)}배`;
    case "pbr":
      return `${value.toFixed(2)}배`;
    case "roe":
      return `${value.toFixed(1)}%`;
    default:
      return String(value);
  }
}

/**
 * 개별 종목 해석 문장 생성 (초보자용)
 */
function generateStockInterpretation(stock: StockMetricsInput, role: StockRole): string {
  const perClass = classifyPER(stock.per);
  const pbrClass = classifyPBR(stock.pbr);
  const roeClass = classifyROE(stock.roe);

  // 역할별 해석 생성
  switch (role) {
    case "수익형": {
      const roeDesc = stock.roe ? `돈 버는 효율(ROE ${stock.roe.toFixed(1)}%)이 높아요.` : "";
      if (pbrClass === "undervalue") {
        return `${roeDesc} 자산 대비 가격도 부담이 적은 편이에요.`;
      }
      if (perClass === "low" || perClass === "mid") {
        return `${roeDesc} 이익 대비 가격도 적당한 수준이에요.`;
      }
      return `${roeDesc} 이미 수익을 잘 내는 구조예요.`;
    }

    case "성장기대": {
      if (stock.per && stock.per > 100) {
        return `이익 대비 가격(PER ${stock.per.toFixed(0)}배)이 매우 높아요. 지금 실적보다 미래 성장에 대한 기대가 가격에 반영된 상태예요.`;
      }
      if (pbrClass === "premium" && roeClass === "high") {
        return `가격이 비싼 편이지만, 수익성(ROE ${stock.roe?.toFixed(1)}%)도 좋아서 실적과 기대가 함께 반영된 상태예요.`;
      }
      if (perClass === "high") {
        return `이익 대비 가격(PER ${stock.per?.toFixed(1)}배)이 높은 편이에요. 성장에 대한 기대가 반영된 상태예요.`;
      }
      return `가격 지표가 높은 편이에요. 미래 성장에 대한 기대가 반영된 상태예요.`;
    }

    case "균형형": {
      const parts: string[] = [];
      if (perClass === "mid") {
        parts.push(`이익 대비 가격(PER ${stock.per?.toFixed(1)}배)`);
      }
      if (pbrClass === "fair") {
        parts.push(`자산 대비 가격(PBR ${stock.pbr?.toFixed(2)}배)`);
      }
      if (parts.length > 0) {
        return `${parts.join("과 ")} 모두 부담이 크지 않은 편이에요. ${roeClass === "mid" ? "수익성도 안정적인 수준이에요." : ""}`.trim();
      }
      return "가격과 수익성이 전체적으로 균형 잡힌 상태로 볼 수 있어요.";
    }

    case "관찰필요": {
      if (roeClass === "high" && perClass === "unknown" && pbrClass === "unknown") {
        return `ROE(${stock.roe?.toFixed(1)}%)는 높게 나오지만, PER/PBR 데이터가 없어서 가격이 비싼지 판단하기 어려워요.`;
      }
      if (roeClass === "low") {
        return "현재 수익성이 낮은 편이에요. 향후 개선 여부를 지켜볼 필요가 있어요.";
      }
      return "아직 판단에 참고할 정보가 적은 상태예요. 데이터가 더 쌓이면 분석이 가능해요.";
    }
  }
}

/**
 * 전체 종목 가이드 생성
 */
function generateStockGuides(stocks: StockMetricsInput[]): StockGuide[] {
  return stocks.map((stock) => {
    const role = classifyStockRole(stock);
    return {
      code: stock.code,
      name: stock.name,
      role,
      interpretation: generateStockInterpretation(stock, role),
      metrics: {
        per: formatMetricValue(stock.per, "per"),
        pbr: formatMetricValue(stock.pbr, "pbr"),
        roe: formatMetricValue(stock.roe, "roe"),
      },
    };
  });
}

// ─────────────────────────────────────────────
// 레거시 요약 (호환용)
// ─────────────────────────────────────────────

function generateLegacySummary(stats: ReturnType<typeof calculateStats>): string {
  const parts: string[] = [];

  if (stats.perLow > stats.perHigh) parts.push("가치주 성향");
  else if (stats.perHigh > stats.perLow) parts.push("성장주 성향");
  else parts.push("혼합형");

  if (stats.roeHigh >= stats.total / 2) parts.push("고수익성");

  return parts.join(", ") + " 포트폴리오";
}

function generateLegacySignalReason(
  signal: PortfolioSignal,
  _stats: ReturnType<typeof calculateStats>
): string {
  switch (signal) {
    case "긍정":
      return "수익성이 좋고 가격도 적당한 종목들이 많아요.";
    case "주의":
      return "가격이 비싸거나 수익성이 낮은 종목이 많아요.";
    default:
      return "다양한 특성의 종목들이 섞여 있어요.";
  }
}

// ─────────────────────────────────────────────
// 메인 생성 함수
// ─────────────────────────────────────────────

export function generatePortfolioInsight(stocks: StockMetricsInput[]): PortfolioInsight | null {
  if (stocks.length === 0) return null;

  const stats = calculateStats(stocks);
  const signal = calculateSignal(stats);

  return {
    stockCount: stats.total,
    dataReadyCount: stats.dataReady,
    signal,

    // 종목별 해석 가이드
    stockGuides: generateStockGuides(stocks),

    // 초보자용
    beginnerSummary: generateBeginnerSummary(stats),
    beginnerReasons: generateBeginnerReasons(stats),
    beginnerChecklist: BEGINNER_CHECKLIST.slice(0, 4),
    glossary: GLOSSARY,

    // 고급 분석
    advancedAnalysis: {
      perAnalysis: generatePERAnalysis(stats),
      pbrAnalysis: generatePBRAnalysis(stats),
      roeAnalysis: generateROEAnalysis(stats),
      sectorAnalysis: generateSectorAnalysis(stocks),
    },

    // 레거시 호환
    summary: generateLegacySummary(stats),
    signalReason: generateLegacySignalReason(signal, stats),
    hasEarlyStageStocks: stats.dataNotReady > 0,
  };
}
