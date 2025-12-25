/**
 * 인사이트 피드 타입 정의
 */

/** 인사이트 카드 유형 */
export type InsightType =
  | "my-summary"    // MY 종목 요약 카드
  | "theme-news"    // 테마 이슈/뉴스 요약 카드
  | "top-mover"     // 특징주/변동성 분석 카드
  | "supply-demand" // 수급 분석 카드
  | "volume-surge"  // 거래량 급등 카드
  | "guide";        // 가이드/교육형 카드

/** 인사이트 중요도 */
export type InsightImportance = "low" | "normal" | "high";

/** 시그널 유형 */
export type SignalType =
  | "foreign-buy"     // 외국인 순매수
  | "foreign-sell"    // 외국인 순매도
  | "institution-buy" // 기관 순매수
  | "institution-sell"// 기관 순매도
  | "volume-surge"    // 거래량 급등
  | "price-up"        // 가격 상승
  | "price-down"      // 가격 하락
  | "trend-reversal"  // 추세 전환
  | "accumulation";   // 매집 징후

/** 인사이트 시그널 */
export interface InsightSignal {
  type: SignalType;
  label: string;
  value?: string;
  sentiment: "positive" | "negative" | "neutral";
}

/** 소스 데이터 스냅샷 (인사이트 생성 근거) */
export interface SourceDataSnapshot {
  price?: number;
  change?: number;
  changeRate?: number;
  volume?: number;
  avgVolume?: number;
  foreignNet5d?: number;
  institutionNet5d?: number;
  individualNet5d?: number;
}

/** 인사이트 데이터 구조 */
export interface Insight {
  /** 고유 ID */
  id: string;
  /** 인사이트 유형 */
  type: InsightType;
  /** 제목 */
  title: string;
  /** 본문 (요약 텍스트) */
  body: string;
  /** 태그 목록 (예: ['MY', '방산', 'AI']) */
  tags: string[];
  /** 관련 종목 코드 배열 */
  relatedStockCodes?: string[];
  /** 생성 일시 (ISO 형식) */
  createdAt: string;
  /** 중요도 */
  importance?: InsightImportance;
  /** 액션 버튼 설정 */
  action?: InsightAction;
  /** 동적 생성 여부 (클라이언트에서 생성된 인사이트) */
  isDynamic?: boolean;

  // === 신규 필드: 구조화된 인사이트 ===
  /** 해석 (왜 이런 현상이 나타나는지) */
  interpretation?: string;
  /** 주의사항 */
  caution?: string;
  /** 시그널 목록 */
  signals?: InsightSignal[];
  /** 인사이트 생성 근거 데이터 스냅샷 */
  sourceData?: SourceDataSnapshot;
  /** 인사이트 생성 시각 (createdAt과 별도로 실제 데이터 기준 시각) */
  generatedAt?: string;
}

/** 인사이트 액션 버튼 */
export interface InsightAction {
  /** 버튼 텍스트 */
  label: string;
  /** 이동할 경로 또는 액션 타입 */
  href?: string;
  /** 비교 페이지로 이동 시 추가할 종목 코드 */
  compareCodes?: string[];
  /** 가이드 페이지 앵커 */
  guideAnchor?: string;
}

/** 인사이트 필터 옵션 */
export interface InsightFilters {
  /** 기간 필터 */
  period: "today" | "1w" | "1m" | "all";
  /** 타입 필터 */
  type: InsightType | "all";
  /** 태그 필터 */
  tag: string | "all";
  /** 정렬 */
  sort: "recommended" | "latest";
  /** 저장된 인사이트만 보기 */
  savedOnly: boolean;
}

/** 인사이트 피드 페이지 기간 라벨 */
export const PERIOD_LABELS: Record<InsightFilters["period"], string> = {
  today: "오늘",
  "1w": "1주",
  "1m": "1개월",
  all: "전체",
};

/** 인사이트 타입 라벨 */
export const TYPE_LABELS: Record<InsightType | "all", string> = {
  all: "전체",
  "my-summary": "MY 관련",
  "theme-news": "테마/뉴스",
  "top-mover": "특징주",
  "supply-demand": "수급 분석",
  "volume-surge": "거래량 급등",
  guide: "가이드",
};

/** 정렬 라벨 */
export const SORT_LABELS: Record<InsightFilters["sort"], string> = {
  recommended: "추천순",
  latest: "최신순",
};
