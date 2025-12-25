import { NextResponse } from "next/server";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import type { Insight, InsightSignal, SourceDataSnapshot } from "@/types";
import type { KiwoomSnapshotDTO, KiwoomInvestorByStockResponseDTO } from "@/types";
import { STOCK_CODE_TO_NAME } from "@/data/insightFeed";

export const runtime = "nodejs";
export const revalidate = 300; // 5분 캐시

interface StockData {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number;
  volume: number;
  foreignNet5d: number;
  institutionNet5d: number;
  individualNet5d: number;
}

// 주요 종목 코드 (시가총액 상위)
const MAJOR_STOCKS = [
  "005930", // 삼성전자
  "000660", // SK하이닉스
  "035420", // NAVER
  "035720", // 카카오
  "373220", // LG에너지솔루션
  "041510", // SM
];

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function toNumber(value?: string | number): number {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const sanitized = String(value).replace(/[^\d.+-]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
}

async function fetchStockData(code: string): Promise<StockData | null> {
  try {
    // 시세 조회
    const quoteData = await kiwoomFetch<KiwoomSnapshotDTO>(
      TR.STOCK_SNAPSHOT,
      { stk_cd: code },
      { retryOnRateLimit: false }
    );

    if (!quoteData?.stk_cd) return null;

    // 투자자 수급 조회
    const today = formatDate(new Date());
    const investorData = await kiwoomFetch<KiwoomInvestorByStockResponseDTO>(
      TR.INVESTOR_BY_STOCK,
      {
        dt: today,
        stk_cd: code,
        amt_qty_tp: "2",
        trde_tp: "0",
        unit_tp: "1",
      },
      { retryOnRateLimit: true }
    );

    const items = investorData.stk_invsr_orgn ?? [];
    const last5Days = items.slice(0, 5);

    const cumulative5Days = {
      foreign: last5Days.reduce((sum, d) => sum + toNumber(d.frgnr_invsr), 0),
      institution: last5Days.reduce((sum, d) => sum + toNumber(d.orgn), 0),
      individual: last5Days.reduce((sum, d) => sum + toNumber(d.ind_invsr), 0),
    };

    return {
      code,
      name: quoteData.stk_nm ?? STOCK_CODE_TO_NAME[code] ?? code,
      price: Math.abs(toNumber(quoteData.cur_prc)),
      change: toNumber(quoteData.pred_pre),
      changeRate: toNumber(quoteData.flu_rt),
      volume: Math.abs(toNumber(quoteData.trde_qty)),
      foreignNet5d: cumulative5Days.foreign,
      institutionNet5d: cumulative5Days.institution,
      individualNet5d: cumulative5Days.individual,
    };
  } catch (error) {
    console.error(`[insights/generate] Failed to fetch ${code}:`, error);
    return null;
  }
}

function generateSignals(data: StockData): InsightSignal[] {
  const signals: InsightSignal[] = [];

  // 외국인 순매수/순매도
  if (data.foreignNet5d > 10000) {
    signals.push({
      type: "foreign-buy",
      label: "외국인 순매수",
      value: `+${(data.foreignNet5d / 10000).toFixed(1)}만주`,
      sentiment: "positive",
    });
  } else if (data.foreignNet5d < -10000) {
    signals.push({
      type: "foreign-sell",
      label: "외국인 순매도",
      value: `${(data.foreignNet5d / 10000).toFixed(1)}만주`,
      sentiment: "negative",
    });
  }

  // 기관 순매수/순매도
  if (data.institutionNet5d > 10000) {
    signals.push({
      type: "institution-buy",
      label: "기관 순매수",
      value: `+${(data.institutionNet5d / 10000).toFixed(1)}만주`,
      sentiment: "positive",
    });
  } else if (data.institutionNet5d < -10000) {
    signals.push({
      type: "institution-sell",
      label: "기관 순매도",
      value: `${(data.institutionNet5d / 10000).toFixed(1)}만주`,
      sentiment: "negative",
    });
  }

  // 가격 변동
  if (data.changeRate >= 3) {
    signals.push({
      type: "price-up",
      label: "강세",
      value: `+${data.changeRate.toFixed(2)}%`,
      sentiment: "positive",
    });
  } else if (data.changeRate <= -3) {
    signals.push({
      type: "price-down",
      label: "약세",
      value: `${data.changeRate.toFixed(2)}%`,
      sentiment: "negative",
    });
  }

  return signals;
}

function generateInsightFromData(data: StockData): Insight | null {
  const signals = generateSignals(data);
  const now = new Date().toISOString();

  const sourceData: SourceDataSnapshot = {
    price: data.price,
    change: data.change,
    changeRate: data.changeRate,
    volume: data.volume,
    foreignNet5d: data.foreignNet5d,
    institutionNet5d: data.institutionNet5d,
    individualNet5d: data.individualNet5d,
  };

  // 수급 인사이트 생성 조건
  const hasStrongForeignBuy = data.foreignNet5d > 50000;
  const hasStrongInstitutionBuy = data.institutionNet5d > 50000;
  const hasStrongForeignSell = data.foreignNet5d < -50000;
  const hasStrongInstitutionSell = data.institutionNet5d < -50000;
  const isStrongGainer = data.changeRate >= 3;
  const isStrongLoser = data.changeRate <= -3;

  // 외국인+기관 동시 매수
  if (hasStrongForeignBuy && hasStrongInstitutionBuy) {
    return {
      id: `dynamic-supply-${data.code}-${Date.now()}`,
      type: "supply-demand",
      title: `${data.name}, 외국인·기관 동반 순매수 진행 중`,
      body: `최근 5일간 외국인과 기관이 함께 ${data.name}을 매수하고 있습니다. 외국인 ${(data.foreignNet5d / 10000).toFixed(1)}만주, 기관 ${(data.institutionNet5d / 10000).toFixed(1)}만주 순매수했습니다.`,
      interpretation: "외국인과 기관의 동반 매수는 일반적으로 긍정적인 신호로 해석됩니다. 중장기 상승 가능성에 대한 기대가 반영된 것일 수 있습니다.",
      caution: "단, 수급만으로 주가 방향을 단정할 수 없으며, 단기 급등 후에는 차익실현 매물이 나올 수 있습니다.",
      tags: ["수급", "외국인", "기관"],
      relatedStockCodes: [data.code],
      createdAt: now,
      generatedAt: now,
      importance: "high",
      isDynamic: true,
      signals,
      sourceData,
      action: {
        label: "상세 분석 보기",
        compareCodes: [data.code],
      },
    };
  }

  // 외국인+기관 동시 매도
  if (hasStrongForeignSell && hasStrongInstitutionSell) {
    return {
      id: `dynamic-supply-sell-${data.code}-${Date.now()}`,
      type: "supply-demand",
      title: `${data.name}, 외국인·기관 동반 순매도 주의`,
      body: `최근 5일간 외국인과 기관이 ${data.name}을 순매도하고 있습니다. 외국인 ${Math.abs(data.foreignNet5d / 10000).toFixed(1)}만주, 기관 ${Math.abs(data.institutionNet5d / 10000).toFixed(1)}만주 순매도했습니다.`,
      interpretation: "외국인과 기관의 동반 매도는 단기 조정 가능성을 시사할 수 있습니다. 해당 종목의 펀더멘털 변화 여부를 확인할 필요가 있습니다.",
      caution: "일시적인 수급 변화일 수 있으므로, 장기 투자 관점에서는 추가 분석이 필요합니다.",
      tags: ["수급", "주의"],
      relatedStockCodes: [data.code],
      createdAt: now,
      generatedAt: now,
      importance: "high",
      isDynamic: true,
      signals,
      sourceData,
      action: {
        label: "상세 분석 보기",
        compareCodes: [data.code],
      },
    };
  }

  // 강한 상승 + 외국인 매수
  if (isStrongGainer && data.foreignNet5d > 10000) {
    return {
      id: `dynamic-mover-${data.code}-${Date.now()}`,
      type: "top-mover",
      title: `${data.name}, 외국인 매수세에 ${data.changeRate.toFixed(1)}% 상승`,
      body: `오늘 ${data.name}이 ${data.changeRate.toFixed(2)}% 상승했습니다. 외국인 순매수가 지속되며 상승 흐름을 주도하고 있습니다.`,
      interpretation: "외국인 매수세가 유입되며 주가가 상승하고 있습니다. 단기 모멘텀이 형성된 것으로 보입니다.",
      caution: "급등 후에는 단기 차익실현 매물이 나올 수 있습니다. 추격 매수보다는 분할 매수를 권장합니다.",
      tags: ["강세", "외국인"],
      relatedStockCodes: [data.code],
      createdAt: now,
      generatedAt: now,
      importance: "high",
      isDynamic: true,
      signals,
      sourceData,
      action: {
        label: "차트 보기",
        compareCodes: [data.code],
      },
    };
  }

  // 강한 하락 + 외국인 매도
  if (isStrongLoser && data.foreignNet5d < -10000) {
    return {
      id: `dynamic-mover-down-${data.code}-${Date.now()}`,
      type: "top-mover",
      title: `${data.name}, 외국인 매도에 ${Math.abs(data.changeRate).toFixed(1)}% 하락`,
      body: `오늘 ${data.name}이 ${data.changeRate.toFixed(2)}% 하락했습니다. 외국인 순매도가 지속되며 하락 압력이 커지고 있습니다.`,
      interpretation: "외국인 매도세가 이어지며 주가가 조정받고 있습니다. 시장 전반의 흐름과 함께 확인이 필요합니다.",
      caution: "패닉셀보다는 냉정한 분석이 필요합니다. 장기 관점에서 매수 기회가 될 수도 있습니다.",
      tags: ["약세", "주의"],
      relatedStockCodes: [data.code],
      createdAt: now,
      generatedAt: now,
      importance: "normal",
      isDynamic: true,
      signals,
      sourceData,
      action: {
        label: "차트 보기",
        compareCodes: [data.code],
      },
    };
  }

  // 일반 수급 변화
  if (Math.abs(data.foreignNet5d) > 30000 || Math.abs(data.institutionNet5d) > 30000) {
    const mainFlow = data.foreignNet5d > data.institutionNet5d ? "외국인" : "기관";
    const mainValue = data.foreignNet5d > data.institutionNet5d ? data.foreignNet5d : data.institutionNet5d;
    const isPositive = mainValue > 0;

    return {
      id: `dynamic-flow-${data.code}-${Date.now()}`,
      type: "supply-demand",
      title: `${data.name}, ${mainFlow} ${isPositive ? "매수" : "매도"} 흐름 감지`,
      body: `${data.name}에서 ${mainFlow}의 ${isPositive ? "순매수" : "순매도"} 흐름이 감지되었습니다. 최근 5일간 ${Math.abs(mainValue / 10000).toFixed(1)}만주 ${isPositive ? "순매수" : "순매도"}했습니다.`,
      interpretation: isPositive
        ? `${mainFlow}의 매수세가 유입되고 있어 긍정적인 흐름으로 해석할 수 있습니다.`
        : `${mainFlow}의 매도세가 이어지고 있어 단기 조정 가능성이 있습니다.`,
      tags: ["수급"],
      relatedStockCodes: [data.code],
      createdAt: now,
      generatedAt: now,
      importance: "normal",
      isDynamic: true,
      signals,
      sourceData,
      action: {
        label: "상세 보기",
        compareCodes: [data.code],
      },
    };
  }

  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const codesParam = searchParams.get("codes");

  // 요청된 종목 코드 또는 기본 주요 종목
  const codes = codesParam ? codesParam.split(",") : MAJOR_STOCKS;

  try {
    // 병렬로 종목 데이터 조회
    const stockDataPromises = codes.map((code) => fetchStockData(code));
    const stockDataResults = await Promise.all(stockDataPromises);

    // null이 아닌 데이터만 필터링
    const validStockData = stockDataResults.filter((data): data is StockData => data !== null);

    // 인사이트 생성
    const insights: Insight[] = [];
    for (const data of validStockData) {
      const insight = generateInsightFromData(data);
      if (insight) {
        insights.push(insight);
      }
    }

    // 중요도 순으로 정렬
    insights.sort((a, b) => {
      const importanceOrder = { high: 0, normal: 1, low: 2 };
      return (importanceOrder[a.importance ?? "normal"] ?? 1) - (importanceOrder[b.importance ?? "normal"] ?? 1);
    });

    return NextResponse.json({
      insights,
      generatedAt: new Date().toISOString(),
      stockCount: validStockData.length,
    });
  } catch (error) {
    console.error("[api/insights/generate] Error:", error);
    return NextResponse.json(
      { message: "인사이트 생성 중 오류가 발생했습니다.", insights: [] },
      { status: 500 }
    );
  }
}
