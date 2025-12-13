import { NextResponse } from "next/server";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/api/quote";
import {
  calculateSMA,
  calculateRSI,
  calculateMACD,
} from "@/lib/technical-analysis";
import {
  formatFlowForPrompt,
  generateInvestorInsight,
  type Cumulative5Days,
  type LatestDayFlow,
} from "@/lib/investor-flow/insight-generator";

/**
 * 수급 데이터 조회 결과 타입
 */
type InvestorFlowResult = {
  cumulative5Days: Cumulative5Days;
  latestDay?: LatestDayFlow;
  status: "success" | "empty" | "error";
  errorMessage?: string;
};

/**
 * 실제 수급 데이터 조회
 */
async function fetchInvestorFlow(
  code: string,
  baseUrl: string
): Promise<InvestorFlowResult> {
  try {
    const response = await fetch(`${baseUrl}/api/kiwoom/investor/${code}`);

    if (!response.ok) {
      const status = response.status;
      if (status === 401) {
        return { cumulative5Days: { individual: 0, foreign: 0, institution: 0 }, status: "error", errorMessage: "세션 만료" };
      }
      if (status === 429) {
        return { cumulative5Days: { individual: 0, foreign: 0, institution: 0 }, status: "error", errorMessage: "요청 한도 초과" };
      }
      return { cumulative5Days: { individual: 0, foreign: 0, institution: 0 }, status: "error", errorMessage: "조회 실패" };
    }

    const data = await response.json();

    if (!data.data || data.data.length === 0) {
      return { cumulative5Days: { individual: 0, foreign: 0, institution: 0 }, status: "empty" };
    }

    const latestDay: LatestDayFlow | undefined = data.data[0]
      ? {
          individualNet: data.data[0].individualNet ?? 0,
          foreignNet: data.data[0].foreignNet ?? 0,
          institutionNet: data.data[0].institutionNet ?? 0,
        }
      : undefined;

    return {
      cumulative5Days: data.cumulative5Days ?? { individual: 0, foreign: 0, institution: 0 },
      latestDay,
      status: "success",
    };
  } catch (error) {
    console.error("[ai-commentary] Failed to fetch investor flow:", error);
    return { cumulative5Days: { individual: 0, foreign: 0, institution: 0 }, status: "error", errorMessage: "네트워크 오류" };
  }
}

export async function GET(
  request: Request,
  props: { params: Promise<{ code: string }> }
) {
  const params = await props.params;
  const code = params.code;

  if (!code) {
    return NextResponse.json({ error: "Stock code is required" }, { status: 400 });
  }

  const baseUrl = new URL(request.url).origin;

  try {
    const [snapshot, candles, newsResponse, investorFlow] = await Promise.all([
      getStockSnapshot(code),
      fetchCandleSeries(code, "DAY", 120),
      fetch(
        `${baseUrl}/api/news?query=${encodeURIComponent(code)}`
      ).then((res) => (res.ok ? res.json() : { data: [] })),
      fetchInvestorFlow(code, baseUrl),
    ]);

    const closePrices = candles.map((c) => c.close);
    const volumes = candles.map((c) => c.volume);

    const ma5 = calculateSMA(closePrices, 5);
    const ma20 = calculateSMA(closePrices, 20);

    const rsi = calculateRSI(closePrices, 14);
    const currentRSI = rsi[rsi.length - 1];

    const { macd, signal } = calculateMACD(closePrices);
    const currentMACD = macd[macd.length - 1];
    const currentSignal = signal[signal.length - 1];

    const avgVol5 = volumes.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const currentVol = volumes.at(-1) ?? 0;
    const volRatio = avgVol5 ? currentVol / avgVol5 : 0;

    // 수급 정보 포맷팅
    const flowSection = investorFlow.status === "success"
      ? formatFlowForPrompt(investorFlow.cumulative5Days, investorFlow.latestDay)
      : investorFlow.status === "empty"
        ? "- 수급 데이터 집계 중 (상장 초기 또는 휴장일)"
        : `- 수급 데이터 조회 실패 (${investorFlow.errorMessage ?? "알 수 없는 오류"})`;

    // 수급 인사이트 생성 (AI 코멘터리 생성에 활용)
    const flowInsight = investorFlow.status === "success"
      ? generateInvestorInsight(investorFlow.cumulative5Days, investorFlow.latestDay)
      : null;

    const prompt = `
[종목명] ${snapshot.name}
[종목코드] ${code}
[차트구간] 최근 3개월 일봉
[가격지표]
  - 현재가: ${snapshot.currentPrice.toLocaleString()}원 (${snapshot.changeRate > 0 ? "+" : ""}${snapshot.changeRate}%)
  - 5일 이동평균선: ${ma5.at(-1)?.toLocaleString()}원 (${
      closePrices.at(-1)! > (ma5.at(-1) ?? 0) ? "주가 > 5일선" : "주가 < 5일선"
    })
  - 20일 이동평균선: ${ma20.at(-1)?.toLocaleString()}원 (${
      closePrices.at(-1)! > (ma20.at(-1) ?? 0) ? "주가 > 20일선" : "주가 < 20일선"
    })
  - RSI(14): ${currentRSI?.toFixed(2)} (${
      currentRSI >= 70 ? "과매수 구간" : currentRSI <= 30 ? "과매도 구간" : "중립 구간"
    })
  - MACD: ${currentMACD?.toFixed(2)} (Signal: ${currentSignal?.toFixed(2)}) - ${
      currentMACD > currentSignal ? "골든크로스 상태" : "데드크로스 상태"
    }
  - 거래량: 전일 대비 ${(
      (currentVol / (volumes.at(-2) ?? 1)) *
      100
    ).toFixed(1)}%, 5일 평균 대비 ${volRatio.toFixed(2)}배

[수급정보]
${flowSection}

[뉴스/공시 요약]
$${
  newsResponse.data
    ?.slice(0, 3)
    .map((item: { title?: string }) => `  - "${item.title ?? "제목 없음"}"`)
    .join("\n") || "  - 관련 주요 뉴스 없음"
}

위 정보를 바탕으로 기술적 패턴과 수급 변화, 뉴스 이벤트를 종합한 차트 코멘터리를 3문장으로 작성해 주세요.
수급의 방향성(외국인·기관 동반 매수/동반 매도/엇갈림 등)을 반드시 1문장에 반영해주세요.
투자 조언은 하지 말고 객관적 분석만 제시해주세요.
    `.trim();

    // 수급 인사이트 문장 생성
    const flowSentence = flowInsight
      ? flowInsight.signal === "positive"
        ? `수급 측면에서는 ${flowInsight.trendSummary.replace("최근 5일: ", "")} 흐름으로 긍정적인 신호를 보이고 있습니다.`
        : flowInsight.signal === "negative"
          ? `수급 측면에서는 ${flowInsight.trendSummary.replace("최근 5일: ", "")} 흐름으로 주의가 필요합니다.`
          : flowInsight.signal === "caution"
            ? `수급 측면에서는 ${flowInsight.trendSummary.replace("최근 5일: ", "")} 흐름으로 신중한 접근이 필요합니다.`
            : `수급 측면에서는 뚜렷한 방향성 없이 혼조세를 보이고 있습니다.`
      : "수급 데이터는 현재 집계 중입니다.";

    return NextResponse.json({
      prompt,
      mockResponse: `현재 ${snapshot.name}의 주가는 20일 이동평균선을 ${
        closePrices.at(-1)! > (ma20.at(-1) ?? 0) ? "상회하며 상승 추세" : "하회하며 조정 국면"
      }를 보이고 있습니다. RSI는 ${currentRSI?.toFixed(1)}로 ${
        currentRSI >= 70 ? "과열권" : currentRSI <= 30 ? "침체권" : "중립적인"
      } 위치에 있으며, MACD는 ${
        currentMACD > currentSignal ? "매수 신호" : "매도 신호"
      }가 우위인 상태입니다. ${flowSentence}`,
      // 추가 데이터: 클라이언트에서 수급 카드에 직접 사용 가능
      investorFlow: investorFlow.status === "success" ? {
        cumulative5Days: investorFlow.cumulative5Days,
        latestDay: investorFlow.latestDay,
        insight: flowInsight,
      } : null,
    });
  } catch (error) {
    console.error("Failed to generate AI commentary:", error);
    return NextResponse.json(
      { error: "Failed to generate AI commentary" },
      { status: 500 }
    );
  }
}
