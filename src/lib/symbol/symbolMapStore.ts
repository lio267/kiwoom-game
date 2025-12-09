/**
 * 종목 심볼 맵 클라이언트 스토어
 *
 * 역할:
 * - /api/stocks/list API를 호출하여 전체 종목 리스트 로드
 * - 메모리에 캐시 (TTL 5분)
 * - 종목 코드 -> 종목명/시장 매핑 제공
 */

import { create } from "zustand";
import type { SymbolInfo, SymbolMap } from "./types";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5분

type SymbolMapState = {
  symbolMap: SymbolMap;
  isLoading: boolean;
  error: string | null;
  lastFetchedAt: number | null;
  initialized: boolean;
};

type SymbolMapActions = {
  /** 심볼맵 로드 (캐시 유효 시 스킵) */
  loadSymbolMap: () => Promise<void>;

  /** 강제 리로드 */
  forceReload: () => Promise<void>;

  /** 특정 코드의 종목 정보 조회 */
  getSymbolInfo: (code: string) => SymbolInfo | undefined;

  /** 특정 코드의 종목명 조회 (없으면 코드 반환) */
  getStockName: (code: string) => string;

  /** 캐시 유효 여부 */
  isCacheValid: () => boolean;
};

type SymbolMapStore = SymbolMapState & SymbolMapActions;

// API 응답 타입
type StockListResponse = {
  results?: {
    code: string;
    name: string;
    marketName: string;
  }[];
  error?: string;
};

export const useSymbolMapStore = create<SymbolMapStore>((set, get) => ({
  // State
  symbolMap: new Map(),
  isLoading: false,
  error: null,
  lastFetchedAt: null,
  initialized: false,

  // Actions
  isCacheValid: () => {
    const { lastFetchedAt, symbolMap } = get();
    if (!lastFetchedAt || symbolMap.size === 0) return false;
    return Date.now() - lastFetchedAt < CACHE_TTL_MS;
  },

  loadSymbolMap: async () => {
    const { isCacheValid, isLoading, initialized } = get();

    // 이미 로딩 중이면 스킵
    if (isLoading) return;

    // 캐시가 유효하면 스킵
    if (initialized && isCacheValid()) return;

    set({ isLoading: true, error: null });

    try {
      const res = await fetch("/api/stocks/list");

      if (!res.ok) {
        throw new Error(`Failed to fetch stock list: ${res.status}`);
      }

      const data: StockListResponse = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const newMap: SymbolMap = new Map();

      for (const item of data.results ?? []) {
        if (item.code) {
          newMap.set(item.code, {
            code: item.code,
            name: item.name || item.code,
            market: item.marketName || "",
          });
        }
      }

      set({
        symbolMap: newMap,
        isLoading: false,
        lastFetchedAt: Date.now(),
        initialized: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("[SymbolMapStore] Failed to load symbol map:", message);
      set({
        isLoading: false,
        error: message,
        initialized: true,
      });
    }
  },

  forceReload: async () => {
    set({ lastFetchedAt: null });
    return get().loadSymbolMap();
  },

  getSymbolInfo: (code: string) => {
    return get().symbolMap.get(code);
  },

  getStockName: (code: string) => {
    const info = get().symbolMap.get(code);
    return info?.name ?? code;
  },
}));

/**
 * 심볼맵에서 종목명 조회 유틸 함수
 * (React 컴포넌트 외부에서 사용)
 */
export function getStockNameFromMap(
  symbolMap: SymbolMap,
  code: string
): string {
  return symbolMap.get(code)?.name ?? code;
}
