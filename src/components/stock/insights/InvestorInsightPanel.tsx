"use client";

import { useMemo } from "react";
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { formatCompactNumber } from "@/lib/utils";

type InvestorInsightPanelProps = {
  cumulative5Days: {
    individual: number;
    foreign: number;
    institution: number;
  };
  latestDay?: {
    individualNet: number;
    foreignNet: number;
    institutionNet: number;
  };
};

type FlowTrend = "buy" | "sell" | "neutral";

/**
 * 순매수 수치를 매수/매도/중립 트렌드로 분류
 */
function classifyTrend(value: number, threshold = 10000): FlowTrend {
  if (value > threshold) return "buy";
  if (value < -threshold) return "sell";
  return "neutral";
}

/**
 * 트렌드에 따른 한글 표현
 */
function getTrendLabel(trend: FlowTrend): string {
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
 * 수급 패턴 분석 및 인사이트 문장 생성
 */
function generateInsights(
  cumulative: InvestorInsightPanelProps["cumulative5Days"],
  _latest?: InvestorInsightPanelProps["latestDay"]
): {
  summary: string;
  interpretation: string;
  signal: "positive" | "negative" | "neutral" | "caution";
} {
  const indTrend = classifyTrend(cumulative.individual);
  const frnTrend = classifyTrend(cumulative.foreign);
  const instTrend = classifyTrend(cumulative.institution);

  // 기관+외국인 동반 매수
  if (frnTrend === "buy" && instTrend === "buy") {
    return {
      summary: `최근 5일간 외국인과 기관이 동반 매수하고 있습니다. ${
        indTrend === "sell"
          ? "개인은 차익실현 매도 중입니다."
          : "개인도 매수에 동참하고 있습니다."
      }`,
      interpretation:
        "외국인·기관 동반 매수는 중기적으로 긍정적인 수급 신호로 해석됩니다. 기업 펀더멘털에 대한 기관 투자자들의 신뢰가 반영된 경우가 많습니다.",
      signal: "positive",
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
          ? "개인 매수 vs 기관·외국인 매도 구조는 단기 반등 가능성이 있으나, 추세 전환으로 보기에는 신중할 필요가 있습니다."
          : "세 주체 모두 매도 흐름으로, 시장 전반의 관망 또는 리스크 회피 국면일 수 있습니다.",
      signal: indTrend === "buy" ? "caution" : "negative",
    };
  }

  // 외국인만 강하게 매수
  if (frnTrend === "buy" && instTrend !== "buy") {
    return {
      summary: `최근 5일간 외국인이 적극 매수 중이며, 기관은 ${getTrendLabel(instTrend)} 상태입니다.`,
      interpretation:
        "외국인 단독 매수는 글로벌 자금 유입 신호일 수 있습니다. 다만 기관의 참여 여부를 함께 확인하는 것이 좋습니다.",
      signal: "positive",
    };
  }

  // 기관만 강하게 매수
  if (instTrend === "buy" && frnTrend !== "buy") {
    return {
      summary: `최근 5일간 기관이 적극 매수 중이며, 외국인은 ${getTrendLabel(frnTrend)} 상태입니다.`,
      interpretation:
        "기관 매수는 연기금·자산운용사 등의 관심을 반영합니다. 중장기 투자 관점에서 참고할 만한 신호입니다.",
      signal: "positive",
    };
  }

  // 개인만 강하게 매수 (기관·외국인 매도/중립)
  if (indTrend === "buy" && frnTrend !== "buy" && instTrend !== "buy") {
    return {
      summary: `최근 5일간 개인 투자자가 꾸준히 매수하고 있으나, 기관·외국인은 ${
        frnTrend === "sell" || instTrend === "sell" ? "매도" : "관망"
      } 흐름입니다.`,
      interpretation:
        "개인 중심의 매수세는 단기 반등을 이끌 수 있지만, 큰 추세 전환 신호로 보기에는 제한적입니다. 가격과 거래량 흐름을 함께 확인하세요.",
      signal: "caution",
    };
  }

  // 모두 중립 또는 혼조
  return {
    summary: `최근 5일간 투자 주체별 수급이 혼조세를 보이고 있습니다. 개인(${getTrendLabel(indTrend)}), 외국인(${getTrendLabel(frnTrend)}), 기관(${getTrendLabel(instTrend)}) 흐름입니다.`,
    interpretation:
      "뚜렷한 방향성 없이 매수·매도가 엇갈리는 구간입니다. 추가적인 방향 확인이 필요한 시점입니다.",
    signal: "neutral",
  };
}

/**
 * 시그널에 따른 배경 색상 (다크모드 대비 강화)
 */
function getSignalStyle(signal: "positive" | "negative" | "neutral" | "caution") {
  switch (signal) {
    case "positive":
      return {
        bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        border: "border-emerald-500/30 dark:border-emerald-500/40",
        icon: "text-emerald-600 dark:text-emerald-400",
      };
    case "negative":
      return {
        bg: "bg-rose-500/10 dark:bg-rose-500/15",
        border: "border-rose-500/30 dark:border-rose-500/40",
        icon: "text-rose-600 dark:text-rose-400",
      };
    case "caution":
      return {
        bg: "bg-amber-500/10 dark:bg-amber-500/15",
        border: "border-amber-500/30 dark:border-amber-500/40",
        icon: "text-amber-600 dark:text-amber-400",
      };
    default:
      return {
        bg: "bg-muted",
        border: "border-border",
        icon: "text-muted-foreground",
      };
  }
}

export function InvestorInsightPanel({
  cumulative5Days,
  latestDay,
}: InvestorInsightPanelProps) {
  const insights = useMemo(
    () => generateInsights(cumulative5Days, latestDay),
    [cumulative5Days, latestDay]
  );

  const style = getSignalStyle(insights.signal);
  const SignalIcon =
    insights.signal === "positive"
      ? TrendingUp
      : insights.signal === "negative"
        ? TrendingDown
        : AlertCircle;

  return (
    <div
      className={`rounded-xl border ${style.border} ${style.bg} p-4 transition-all`}
    >
      {/* 헤더 */}
      <div className="mb-3 flex items-center gap-2">
        <div className={`rounded-lg bg-card p-1.5 ${style.icon}`}>
          <Lightbulb className="h-4 w-4" />
        </div>
        <h4 className="text-sm font-semibold text-foreground">
          수급 인사이트
        </h4>
        <SignalIcon className={`ml-auto h-4 w-4 ${style.icon}`} />
      </div>

      {/* 요약 문장 */}
      <p className="mb-3 text-sm leading-relaxed text-foreground">
        {insights.summary}
      </p>

      {/* 해석 가이드 */}
      <div className="rounded-lg bg-card/80 p-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">
            해석 가이드:
          </span>{" "}
          {insights.interpretation}
        </p>
      </div>

      {/* 5일 수급 요약 (숫자) */}
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${
            cumulative5Days.individual > 0
              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
              : cumulative5Days.individual < 0
                ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {`개인 ${cumulative5Days.individual > 0 ? "+" : ""}${formatCompactNumber(cumulative5Days.individual, 0)}`}
        </span>
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${
            cumulative5Days.foreign > 0
              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
              : cumulative5Days.foreign < 0
                ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {`외국인 ${cumulative5Days.foreign > 0 ? "+" : ""}${formatCompactNumber(cumulative5Days.foreign, 0)}`}
        </span>
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${
            cumulative5Days.institution > 0
              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
              : cumulative5Days.institution < 0
                ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {`기관 ${cumulative5Days.institution > 0 ? "+" : ""}${formatCompactNumber(cumulative5Days.institution, 0)}`}
        </span>
      </div>

      {/* 주의 문구 */}
      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        <AlertCircle className="mr-1 inline-block h-3 w-3" />
        수급은 <strong className="text-foreground">타이밍 보조 지표</strong>이며, 단독으로 매수·매도 판단을
        내리기 어렵습니다. 가격 흐름, 거래량과 함께 참고하세요.
      </p>
    </div>
  );
}
