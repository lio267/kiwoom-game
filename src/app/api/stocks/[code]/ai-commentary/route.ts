import { NextResponse } from "next/server";
import {
  getStockSnapshot,
  fetchCandleSeries,
} from "@/lib/kiwoom-rest";
import {
  calculateSMA,
  calculateRSI,
  calculateMACD,
} from "@/lib/technical-analysis";

// Mock investor data since we don't have a real API for it yet
const getMockInvestorData = () => ({
  foreign: { netBuy: 950000, trend: "increasing" },
  institution: { netBuy: -300000, trend: "decreasing" },
  program: { netBuy: 200000000, trend: "stable" },
});

export async function GET(
  request: Request,
  props: { params: Promise<{ code: string }> }
) {
  const params = await props.params;
  const code = params.code;

  if (!code) {
    return NextResponse.json(
      { error: "Stock code is required" },
      { status: 400 }
    );
  }

  try {
    // 1. Fetch Data in Parallel
    const [snapshot, candles, newsResponse] = await Promise.all([
      getStockSnapshot(code),
      fetchCandleSeries(code, "DAY", 120),
      fetch(
        `${new URL(request.url).origin}/api/news?query=${encodeURIComponent(
          code
        )}`
      ).then((res) => (res.ok ? res.json() : { data: [] })),
    ]);

    // 2. Calculate Technical Indicators
    const closePrices = candles.map((c) => c.close);
    const volumes = candles.map((c) => c.volume);

    // SMA
    const ma5 = calculateSMA(closePrices, 5);
    const ma20 = calculateSMA(closePrices, 20);
    const ma60 = calculateSMA(closePrices, 60);

    // RSI
    const rsi = calculateRSI(closePrices, 14);
    const currentRSI = rsi[rsi.length - 1];

    // MACD
    const { macd, signal } = calculateMACD(closePrices);
    const currentMACD = macd[macd.length - 1];
    const currentSignal = signal[signal.length - 1];

    // Volume Analysis
    const avgVol5 =
      volumes.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const currentVol = volumes[volumes.length - 1];
    const volRatio = currentVol / avgVol5;

    // 3. Construct Prompt
    const prompt = `
[종목명] ${snapshot.name}
[종목코드] ${code}
[차트구간] 최근 3개월 일봉
[가격지표]
  - 현재가: ${snapshot.currentPrice.toLocaleString()}원 (${
      snapshot.changeRate > 0 ? "+" : ""
    }${snapshot.changeRate}%)
  - 5일 이동평균선: ${ma5[ma5.length - 1]?.toLocaleString()}원 (${
      closePrices[closePrices.length - 1] > (ma5[ma5.length - 1] || 0)
        ? "주가 > 5일선"
        : "주가 < 5일선"
    })
  - 20일 이동평균선: ${ma20[ma20.length - 1]?.toLocaleString()}원 (${
      closePrices[closePrices.length - 1] > (ma20[ma20.length - 1] || 0)
        ? "주가 > 20일선"
        : "주가 < 20일선"
    })
  - RSI(14): ${currentRSI?.toFixed(2)} (${
      currentRSI >= 70
        ? "과매수 구간"
        : currentRSI <= 30
        ? "과매도 구간"
        : "중립 구간"
    })
  - MACD: ${currentMACD?.toFixed(2)} (Signal: ${currentSignal?.toFixed(2)}) - ${
      currentMACD > currentSignal ? "골든크로스 상태" : "데드크로스 상태"
    }
  - 거래량: 전일 대비 ${(
      (currentVol / (volumes[volumes.length - 2] || 1)) *
      100
    ).toFixed(1)}%, 5일 평균 대비 ${volRatio.toFixed(2)}배

[수급정보] (모의 데이터)
  - 외국인 5일 누적 순매수: ${getMockInvestorData().foreign.netBuy > 0 ? "+" : ""}${
      getMockInvestorData().foreign.netBuy
    }주
  - 기관 5일 누적 순매수: ${getMockInvestorData().institution.netBuy > 0 ? "+" : ""}${
      getMockInvestorData().institution.netBuy
    }주

[뉴스/공시 요약]
${
  // @ts-ignore
  newsResponse.data
    ?.slice(0, 3)
    // @ts-ignore
    .map((item) => `  - "${item.title}"`)
    .join("\n") || "  - 관련 주요 뉴스 없음"
}

위 정보를 바탕으로 기술적 패턴과 수급 변화, 뉴스 이벤트를 종합한 차트 코멘터리를 3문장으로 작성해 주세요. 투자 조언은 하지 말고 객관적 분석만 제시해주세요.
    `.trim();

    // 4. Return Response
    // In a real scenario, we would send 'prompt' to an LLM API.
    // Here we return the prompt and a mock response.
    return NextResponse.json({
      prompt,
      mockResponse: `현재 ${snapshot.name}의 주가는 20일 이동평균선을 ${
        closePrices[closePrices.length - 1] > (ma20[ma20.length - 1] || 0)
          ? "상회하며 상승 추세"
          : "하회하며 조정 국면"
      }를 보이고 있습니다. RSI는 ${currentRSI?.toFixed(
        1
      )}로 ${
        currentRSI >= 70 ? "과열권" : currentRSI <= 30 ? "침체권" : "중립적인"
      } 위치에 있으며, MACD는 ${
        currentMACD > currentSignal ? "매수 신호" : "매도 신호"
      }가 우위인 상태입니다. 최근 거래량이 5일 평균 대비 ${volRatio.toFixed(
        1
      )}배로 ${
        volRatio > 1.2 ? "증가하여 변동성 확대" : "안정적인 흐름"
      }가 예상되므로 수급 변화에 유의할 필요가 있습니다.`,
    });
  } catch (error) {
    console.error("Failed to generate AI commentary:", error);
    return NextResponse.json(
      { error: "Failed to generate AI commentary" },
      { status: 500 }
    );
  }
}
