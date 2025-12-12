/**
 * 정적 인사이트 피드 데이터
 *
 * 운영자/AI가 생성한 큐레이션 인사이트
 * 클라이언트에서 import하여 동적 인사이트와 함께 사용
 */

import type { Insight } from "@/types";

/** 종목 코드 → 회사명 매핑 */
export const STOCK_CODE_TO_NAME: Record<string, string> = {
  // 대형주
  "005930": "삼성전자",
  "000660": "SK하이닉스",
  "035420": "NAVER",
  "035720": "카카오",
  "373220": "LG에너지솔루션",
  "051910": "LG화학",
  "006400": "삼성SDI",
  "003670": "포스코퓨처엠",
  "247540": "에코프로비엠",
  // 방산
  "012450": "한화에어로스페이스",
  "064350": "현대로템",
  "079550": "LIG넥스원",
  // 바이오
  "207940": "삼성바이오로직스",
  "068270": "셀트리온",
  "196170": "알테오젠",
  // 조선
  "009540": "HD한국조선해양",
  "010140": "삼성중공업",
  "042660": "한화오션",
  // 엔터
  "035900": "JYP엔터테인먼트",
  "041510": "SM엔터테인먼트",
  "352820": "하이브",
  // 자동차
  "005380": "현대차",
  "000270": "기아",
  // 금융
  "055550": "신한지주",
  "105560": "KB금융",
  "086790": "하나금융지주",
  // 기타
  "096770": "SK이노베이션",
  "034730": "SK",
  "028260": "삼성물산",
  "017670": "SK텔레콤",
  "030200": "KT",
  "066570": "LG전자",
  "003550": "LG",
  "032830": "삼성생명",
  "000810": "삼성화재",
};

/** 종목 코드를 회사명으로 변환 (없으면 코드 반환) */
export function getStockName(code: string): string {
  return STOCK_CODE_TO_NAME[code] ?? code;
}

/** 테마 태그 목록 */
export const INSIGHT_TAGS = [
  "MY",
  "AI",
  "반도체",
  "2차전지",
  "방산",
  "바이오",
  "엔터",
  "자동차",
  "금융",
  "에너지",
  "조선",
] as const;

export type InsightTag = (typeof INSIGHT_TAGS)[number];

/** 정적 인사이트 데이터 */
export const STATIC_INSIGHTS: Insight[] = [
  // 테마 뉴스 인사이트
  {
    id: "static-1",
    type: "theme-news",
    title: "AI 반도체 수요 기대감으로 SK하이닉스 강세",
    body: "HBM(고대역폭 메모리) 수요 증가에 따른 실적 개선 기대감이 반영되고 있습니다. 외국인 순매수세가 지속되며, AI 서버 투자 확대로 메모리 반도체 업황 회복 전망이 우세합니다.",
    tags: ["AI", "반도체"],
    relatedStockCodes: ["000660", "005930"],
    createdAt: new Date().toISOString(),
    importance: "high",
    action: {
      label: "관련 종목 비교하기",
      compareCodes: ["000660", "005930"],
    },
  },
  {
    id: "static-2",
    type: "theme-news",
    title: "방산주, 글로벌 지정학적 리스크로 관심 지속",
    body: "동유럽 및 중동 지역 긴장 고조로 방산 수출 기대감이 높아지고 있습니다. 한화에어로스페이스, 현대로템 등 주요 방산주의 수주 모멘텀이 주목받고 있습니다.",
    tags: ["방산"],
    relatedStockCodes: ["012450", "064350", "079550"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3시간 전
    importance: "high",
    action: {
      label: "방산주 비교하기",
      compareCodes: ["012450", "064350", "079550"],
    },
  },
  {
    id: "static-3",
    type: "theme-news",
    title: "2차전지 업종, 전기차 수요 둔화 우려에 약세",
    body: "글로벌 전기차 판매 성장률 둔화 우려가 지속되며 2차전지 관련주가 약세를 보이고 있습니다. 다만, 중장기적으로 ESS 수요 증가와 신규 배터리 기술 개발이 긍정적 요인으로 작용할 전망입니다.",
    tags: ["2차전지"],
    relatedStockCodes: ["051910", "003670", "247540"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6시간 전
    importance: "normal",
    action: {
      label: "2차전지 종목 보기",
      compareCodes: ["051910", "003670", "247540"],
    },
  },
  {
    id: "static-4",
    type: "theme-news",
    title: "바이오주, 임상 결과 발표 시즌 돌입",
    body: "주요 바이오 기업들의 임상 3상 결과 발표가 예정되어 있어 관련주 변동성 확대가 예상됩니다. 삼성바이오로직스는 CMO 수주 호조로 안정적인 흐름을 보이고 있습니다.",
    tags: ["바이오"],
    relatedStockCodes: ["207940", "068270", "196170"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(), // 12시간 전
    importance: "normal",
    action: {
      label: "바이오주 비교하기",
      compareCodes: ["207940", "068270", "196170"],
    },
  },
  // 가이드 인사이트
  {
    id: "static-5",
    type: "guide",
    title: "PER, PBR, ROE 한 번에 이해하기",
    body: "주식 투자의 기본이 되는 밸류에이션 지표들을 쉽게 설명합니다. 각 지표가 의미하는 바와 활용 방법을 알아보세요.",
    tags: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1일 전
    importance: "normal",
    action: {
      label: "투자 가이드 보기",
      href: "/stock-guide",
      guideAnchor: "valuation",
    },
  },
  {
    id: "static-6",
    type: "guide",
    title: "주식 이벤트: 유상증자와 무상증자의 차이",
    body: "기업의 자본 조달 방식인 유상증자와 무상증자가 주가에 미치는 영향을 알아봅니다. 투자자 입장에서 어떻게 대응해야 할지 설명합니다.",
    tags: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2일 전
    importance: "low",
    action: {
      label: "투자 가이드 보기",
      href: "/stock-guide",
      guideAnchor: "events",
    },
  },
  {
    id: "static-7",
    type: "guide",
    title: "거래량으로 매매 타이밍 잡는 법",
    body: "거래량은 주가 움직임의 신뢰도를 판단하는 중요한 지표입니다. 거래량 분석을 통해 매수/매도 타이밍을 잡는 방법을 알아보세요.",
    tags: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3일 전
    importance: "normal",
    action: {
      label: "투자 가이드 보기",
      href: "/stock-guide",
      guideAnchor: "volume",
    },
  },
  // 조선/에너지 테마
  {
    id: "static-8",
    type: "theme-news",
    title: "조선주, LNG선 수주 호조로 강세 지속",
    body: "글로벌 LNG 수요 증가에 따른 LNG 운반선 발주가 이어지며 국내 조선사들의 수주 잔고가 사상 최고 수준을 기록하고 있습니다.",
    tags: ["조선", "에너지"],
    relatedStockCodes: ["009540", "010140", "042660"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    importance: "normal",
    action: {
      label: "조선주 비교하기",
      compareCodes: ["009540", "010140", "042660"],
    },
  },
  // 엔터테인먼트
  {
    id: "static-9",
    type: "theme-news",
    title: "K-POP 아이돌 컴백 시즌, 엔터주 주목",
    body: "주요 기획사들의 아티스트 컴백이 예정되어 있어 엔터테인먼트 관련주에 대한 관심이 높아지고 있습니다. 앨범 판매 및 콘서트 투어 수익 증가가 예상됩니다.",
    tags: ["엔터"],
    relatedStockCodes: ["035900", "041510", "352820"],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    importance: "low",
    action: {
      label: "엔터주 비교하기",
      compareCodes: ["035900", "041510", "352820"],
    },
  },
];

/**
 * 특정 태그와 관련된 정적 인사이트 필터링
 */
export function getStaticInsightsByTag(tag: string): Insight[] {
  if (tag === "all") return STATIC_INSIGHTS;
  return STATIC_INSIGHTS.filter((insight) => insight.tags.includes(tag));
}

/**
 * 특정 종목 코드와 관련된 정적 인사이트 필터링
 */
export function getStaticInsightsByStockCodes(codes: string[]): Insight[] {
  if (!codes.length) return [];
  return STATIC_INSIGHTS.filter((insight) =>
    insight.relatedStockCodes?.some((code) => codes.includes(code))
  );
}
