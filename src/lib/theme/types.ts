/**
 * 테마 인사이트 관련 타입 정의
 */

export type Theme = {
  id: string;
  name: string;
  stocks: string[];
};

export type ThemeStockInfo = {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number;
  volume: number;
};

export type ThemeItem = ThemeStockInfo & {
  /** 추천 종목 여부 */
  isRecommended: boolean;
  /** 사용자 커스텀 종목 여부 */
  isCustom: boolean;
};

export type ThemeCacheEntry = {
  items: ThemeItem[];
  fetchedAt: number;
};

export type CustomPicksMap = Record<string, string[]>;
