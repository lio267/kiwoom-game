/**
 * 테마 인사이트 Zustand Store
 *
 * 핵심 기능:
 * 1. 테마별 추천 종목 캐싱 (TTL 기반)
 * 2. 테마별 커스텀 종목 관리 (localStorage 연동)
 * 3. 추천 + 커스텀 병합 결과 제공
 * 4. 프리페치 지원
 */

import { create } from "zustand";
import {
  loadCustomPicks,
  saveCustomPicks,
  loadSelectedTheme,
  saveSelectedTheme,
  type Theme,
  type ThemeStockInfo,
  type CustomPicksMap,
} from "@/lib/theme";

/** 캐시 TTL (5분) */
const CACHE_TTL_MS = 5 * 60 * 1000;

type ThemeCacheEntry = {
  stocks: string[];
  stockInfo: Map<string, ThemeStockInfo>;
  fetchedAt: number;
};

type ThemeInsightState = {
  /** 테마 목록 */
  themes: Theme[];
  themesLoading: boolean;

  /** 선택된 테마 ID */
  selectedThemeId: string | null;

  /** 테마별 캐시 (추천 종목) */
  cacheByTheme: Map<string, ThemeCacheEntry>;

  /** 테마별 로딩 상태 */
  loadingByTheme: Map<string, boolean>;

  /** 테마별 커스텀 종목 */
  customCodesByTheme: CustomPicksMap;

  /** 초기화 완료 여부 */
  initialized: boolean;
};

type ThemeInsightActions = {
  /** 초기화 (localStorage 로드) */
  initialize: () => void;

  /** 테마 목록 설정 */
  setThemes: (themes: Theme[]) => void;
  setThemesLoading: (loading: boolean) => void;

  /** 테마 선택 */
  selectTheme: (themeId: string) => void;

  /** 캐시 설정 */
  setThemeCache: (
    themeId: string,
    stocks: string[],
    stockInfo: Map<string, ThemeStockInfo>
  ) => void;

  /** 로딩 상태 설정 */
  setThemeLoading: (themeId: string, loading: boolean) => void;

  /** 캐시 유효성 확인 */
  isCacheValid: (themeId: string) => boolean;

  /** 캐시된 데이터 가져오기 */
  getCachedData: (themeId: string) => ThemeCacheEntry | null;

  /** 커스텀 종목 추가 */
  addCustomStock: (themeId: string, stockCode: string) => void;

  /** 커스텀 종목 삭제 */
  removeCustomStock: (themeId: string, stockCode: string) => void;

  /** 특정 테마의 커스텀 종목 가져오기 */
  getCustomCodes: (themeId: string) => string[];

  /** 특정 종목이 이미 추가되어 있는지 확인 */
  isStockInTheme: (themeId: string, stockCode: string) => boolean;
};

export const useThemeInsightStore = create<ThemeInsightState & ThemeInsightActions>(
  (set, get) => ({
    // State
    themes: [],
    themesLoading: false,
    selectedThemeId: null,
    cacheByTheme: new Map(),
    loadingByTheme: new Map(),
    customCodesByTheme: {},
    initialized: false,

    // Actions
    initialize: () => {
      if (get().initialized) return;

      const customPicks = loadCustomPicks();
      const savedTheme = loadSelectedTheme();

      set({
        customCodesByTheme: customPicks,
        selectedThemeId: savedTheme,
        initialized: true,
      });
    },

    setThemes: (themes) => set({ themes }),
    setThemesLoading: (loading) => set({ themesLoading: loading }),

    selectTheme: (themeId) => {
      set({ selectedThemeId: themeId });
      saveSelectedTheme(themeId);
    },

    setThemeCache: (themeId, stocks, stockInfo) => {
      const newCache = new Map(get().cacheByTheme);
      newCache.set(themeId, {
        stocks,
        stockInfo,
        fetchedAt: Date.now(),
      });
      set({ cacheByTheme: newCache });
    },

    setThemeLoading: (themeId, loading) => {
      const newLoading = new Map(get().loadingByTheme);
      newLoading.set(themeId, loading);
      set({ loadingByTheme: newLoading });
    },

    isCacheValid: (themeId) => {
      const cache = get().cacheByTheme.get(themeId);
      if (!cache) return false;
      return Date.now() - cache.fetchedAt < CACHE_TTL_MS;
    },

    getCachedData: (themeId) => {
      return get().cacheByTheme.get(themeId) ?? null;
    },

    addCustomStock: (themeId, stockCode) => {
      const current = get().customCodesByTheme;
      const themeList = current[themeId] ?? [];

      // 중복 체크
      if (themeList.includes(stockCode)) {
        return;
      }

      const updated = {
        ...current,
        [themeId]: [...themeList, stockCode],
      };

      set({ customCodesByTheme: updated });
      saveCustomPicks(updated);
    },

    removeCustomStock: (themeId, stockCode) => {
      const current = get().customCodesByTheme;
      const themeList = current[themeId] ?? [];

      const updated = {
        ...current,
        [themeId]: themeList.filter((code) => code !== stockCode),
      };

      set({ customCodesByTheme: updated });
      saveCustomPicks(updated);
    },

    getCustomCodes: (themeId) => {
      return get().customCodesByTheme[themeId] ?? [];
    },

    isStockInTheme: (themeId, stockCode) => {
      const customCodes = get().getCustomCodes(themeId);
      const cache = get().getCachedData(themeId);
      const recommendedCodes = cache?.stocks ?? [];

      return customCodes.includes(stockCode) || recommendedCodes.includes(stockCode);
    },
  })
);
