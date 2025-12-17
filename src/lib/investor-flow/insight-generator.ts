/**
 * 투자자 수급 인사이트 생성 유틸리티
 * - InvestorInsightPanel 컴포넌트와 AI 코멘터리 API에서 공용 사용
 */

export type FlowTrend = "buy" | "sell" | "neutral";

export type Cumulative5Days = {
  individual: number;
  foreign: number;
  institution: number;
};

export type LatestDayFlow = {
  date?: string; // YYYYMMDD 형식
  individualNet: number;
  foreignNet: number;
  institutionNet: number;
};

export type InsightResult = {
  summary: string;
  interpretation: string;
  signal: "positive" | "negative" | "neutral" | "caution";
  trendSummary: string; // 간단 요약 (예: "개인 매수 / 외국인·기관 매도")
};

/**
 * 순매수 수치를 매수/매도/중립 트렌드로 분류
 */
export function classifyTrend(value: number, threshold = 10000): FlowTrend {
  if (value > threshold) return "buy";
  if (value < -threshold) return "sell";
  return "neutral";
}

/**
 * 트렌드에 따른 한글 표현
 */
export function getTrendLabel(trend: FlowTrend): string {
  switch (trend) {
    case "buy":
      return "순매수";
    case "sell":
      return "순매도";
    default:
      return "관망";
  }
}

/**
 * 트렌드에 따른 간단한 표현 (요약용)
 */
function getSimpleTrendLabel(trend: FlowTrend): string {
  switch (trend) {
    case "buy":
      return "매수";
    case "sell":
      return "매도";
    default:
      return "관망";
  }
}

/**
 * 수급 패턴 분석 및 인사이트 문장 생성
 */
export function generateInvestorInsight(
  cumulative: Cumulative5Days,
  _latest?: LatestDayFlow
): InsightResult {
  const indTrend = classifyTrend(cumulative.individual);
  const frnTrend = classifyTrend(cumulative.foreign);
  const instTrend = classifyTrend(cumulative.institution);

  // 간단 요약 생성
  const trendParts: string[] = [];
  if (indTrend !== "neutral") {
    trendParts.push(`개인 ${getSimpleTrendLabel(indTrend)}`);
  }
  if (frnTrend !== "neutral" || instTrend !== "neutral") {
    const frnInst: string[] = [];
    if (frnTrend !== "neutral") frnInst.push("외국인");
    if (instTrend !== "neutral") frnInst.push("기관");

    if (frnTrend === instTrend && frnTrend !== "neutral") {
      trendParts.push(`${frnInst.join("·")} ${getSimpleTrendLabel(frnTrend)}`);
    } else {
      if (frnTrend !== "neutral") trendParts.push(`외국인 ${getSimpleTrendLabel(frnTrend)}`);
      if (instTrend !== "neutral") trendParts.push(`기관 ${getSimpleTrendLabel(instTrend)}`);
    }
  }

  const trendSummary = trendParts.length > 0
    ? `최근 5일: ${trendParts.join(" / ")}`
    : "최근 5일: 방향성 없음";

  // 기관+외국인 동반 매수
  if (frnTrend === "buy" && instTrend === "buy") {
    return {
      summary: `최근 5일간 외국인과 기관이 동반 매수하고 있습니다. ${
        indTrend === "sell"
          ? "개인은 차익실현 매도 중입니다."
          : "개인도 매수에 동참하고 있습니다."
      }`,
      interpretation:
        "외국인·기관 동반 매수는 중기적으로 긍정적인 수급 신호로 해석됩니다.",
      signal: "positive",
      trendSummary,
    };
  }

  // 기관+외국인 동반 매도
  if (frnTrend === "sell" && instTrend === "sell") {
    return {
      summary: `최근 5일간 외국인과 기관이 모두 순매도 중입니다. ${
        indTrend === "buy"
          ? "개인 투자자가 물량을 받아내는 구조입니다."
          : "개인도 함께 매도하고 있습니다."
      }`,
      interpretation:
        indTrend === "buy"
          ? "개인 매수 vs 기관·외국인 매도 구조는 신중할 필요가 있습니다."
          : "세 주체 모두 매도 흐름으로, 리스크 회피 국면일 수 있습니다.",
      signal: indTrend === "buy" ? "caution" : "negative",
      trendSummary,
    };
  }

  // 외국인만 강하게 매수
  if (frnTrend === "buy" && instTrend !== "buy") {
    return {
      summary: `최근 5일간 외국인이 적극 매수 중이며, 기관은 ${getTrendLabel(instTrend)} 상태입니다.`,
      interpretation:
        "외국인 단독 매수는 글로벌 자금 유입 신호일 수 있습니다.",
      signal: "positive",
      trendSummary,
    };
  }

  // 기관만 강하게 매수
  if (instTrend === "buy" && frnTrend !== "buy") {
    return {
      summary: `최근 5일간 기관이 적극 매수 중이며, 외국인은 ${getTrendLabel(frnTrend)} 상태입니다.`,
      interpretation:
        "기관 매수는 연기금·자산운용사 등의 관심을 반영합니다.",
      signal: "positive",
      trendSummary,
    };
  }

  // 개인만 강하게 매수 (기관·외국인 매도/중립)
  if (indTrend === "buy" && frnTrend !== "buy" && instTrend !== "buy") {
    return {
      summary: `최근 5일간 개인 투자자가 꾸준히 매수하고 있으나, 기관·외국인은 ${
        frnTrend === "sell" || instTrend === "sell" ? "매도" : "관망"
      } 흐름입니다.`,
      interpretation:
        "개인 중심의 매수세는 단기 반등을 이끌 수 있지만, 큰 추세 전환 신호로 보기에는 제한적입니다.",
      signal: "caution",
      trendSummary,
    };
  }

  // 모두 중립 또는 혼조
  return {
    summary: `최근 5일간 투자 주체별 수급이 혼조세를 보이고 있습니다.`,
    interpretation:
      "뚜렷한 방향성 없이 매수·매도가 엇갈리는 구간입니다.",
    signal: "neutral",
    trendSummary,
  };
}

/**
 * 숫자를 부호 포함 문자열로 포맷팅
 */
export function formatSignedFlow(value: number): string {
  if (value === 0) return "0";
  const formatted = Math.abs(value).toLocaleString();
  return value > 0 ? `+${formatted}` : `-${formatted}`;
}

/**
 * YYYYMMDD 형식의 날짜를 MM/DD 형식으로 변환
 */
function formatDateLabel(dateStr?: string): string {
  if (!dateStr || dateStr.length !== 8) return "최근일";
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6, 8);
  return `${month}/${day}`;
}

/**
 * 수급 데이터를 AI 프롬프트용 텍스트로 변환
 */
export function formatFlowForPrompt(
  cumulative: Cumulative5Days,
  latest?: LatestDayFlow
): string {
  const lines = [
    `- 개인 5일 누적 순매수: ${formatSignedFlow(cumulative.individual)}주`,
    `- 외국인 5일 누적 순매수: ${formatSignedFlow(cumulative.foreign)}주`,
    `- 기관 5일 누적 순매수: ${formatSignedFlow(cumulative.institution)}주`,
  ];

  // 최근일 데이터가 있고, 하나라도 0이 아닌 값이 있을 때만 표시
  if (latest && (latest.individualNet !== 0 || latest.foreignNet !== 0 || latest.institutionNet !== 0)) {
    const dateLabel = formatDateLabel(latest.date);
    lines.push(
      `- 당일(${dateLabel}): 개인 ${formatSignedFlow(latest.individualNet)}주 / 외국인 ${formatSignedFlow(latest.foreignNet)}주 / 기관 ${formatSignedFlow(latest.institutionNet)}주`
    );
  }

  return lines.join("\n");
}
