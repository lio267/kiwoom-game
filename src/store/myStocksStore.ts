/**
 * MY 테마 전용 Zustand Store
 *
 * "MY" 테마는 사용자가 직접 추가한 종목만 관리하는 특수 테마입니다.
 * - 추천 종목 없음
 * - 모든 종목이 "내 종목"
 * - localStorage로 영속성 보장
 */

import { create } from "zustand";
import type { ThemeStockInfo } from "@/lib/theme";

/** localStorage 키 */
const MY_STOCKS_STORAGE_KEY = "nextinfo_my_stocks_v1";

export type MyStock = {
  code: string;
  name: string;
};

type MyStocksState = {
  /** MY 종목 리스트 (코드 + 이름만 저장) */
  myStocks: MyStock[];

  /** 초기화 완료 여부 */
  initialized: boolean;
};

type MyStocksActions = {
  /** 초기화 (localStorage 로드) */
  initialize: () => void;

  /** MY 종목 추가 */
  addMyStock: (stock: MyStock) => void;

  /** MY 종목 삭제 */
  removeMyStock: (code: string) => void;

  /** 특정 종목이 MY에 있는지 확인 */
  isInMyStocks: (code: string) => boolean;

  /** MY 종목 코드 배열 반환 */
  getMyStockCodes: () => string[];

  /** MY 종목 순서 변경 */
  moveMyStock: (fromIndex: number, toIndex: number) => void;
};

/**
 * localStorage에서 MY 종목 로드
 */
function loadFromStorage(): MyStock[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = localStorage.getItem(MY_STOCKS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // 유효성 검사
    return parsed.filter(
      (item): item is MyStock =>
        typeof item === "object" &&
        item !== null &&
        typeof item.code === "string" &&
        typeof item.name === "string"
    );
  } catch {
    return [];
  }
}

/**
 * localStorage에 MY 종목 저장
 */
function saveToStorage(stocks: MyStock[]): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(MY_STOCKS_STORAGE_KEY, JSON.stringify(stocks));
  } catch (error) {
    console.error("[myStocksStore] 저장 실패:", error);
  }
}

export const useMyStocksStore = create<MyStocksState & MyStocksActions>(
  (set, get) => ({
    // State
    myStocks: [],
    initialized: false,

    // Actions
    initialize: () => {
      if (get().initialized) return;

      const loaded = loadFromStorage();
      set({
        myStocks: loaded,
        initialized: true,
      });
    },

    addMyStock: (stock) => {
      const current = get().myStocks;

      // 중복 체크
      if (current.some((s) => s.code === stock.code)) {
        return;
      }

      const updated = [...current, stock];
      set({ myStocks: updated });
      saveToStorage(updated);
    },

    removeMyStock: (code) => {
      const current = get().myStocks;
      const updated = current.filter((s) => s.code !== code);
      set({ myStocks: updated });
      saveToStorage(updated);
    },

    isInMyStocks: (code) => {
      return get().myStocks.some((s) => s.code === code);
    },

    getMyStockCodes: () => {
      return get().myStocks.map((s) => s.code);
    },

    moveMyStock: (fromIndex, toIndex) => {
      const current = get().myStocks;
      const len = current.length;

      // 범위 체크: 유효하지 않은 인덱스이거나 같은 위치면 무시
      if (
        fromIndex < 0 ||
        fromIndex >= len ||
        toIndex < 0 ||
        toIndex >= len ||
        fromIndex === toIndex
      ) {
        return;
      }

      // 배열 복사 후 재정렬
      const updated = [...current];
      const [movedItem] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, movedItem);

      set({ myStocks: updated });
      saveToStorage(updated);
    },
  })
);

/**
 * MY 종목 정보를 ThemeItem 형식으로 변환하는 헬퍼
 * (실제 시세 정보는 별도로 로드해야 함)
 */
export function myStockToThemeStockInfo(stock: MyStock): ThemeStockInfo {
  return {
    code: stock.code,
    name: stock.name,
    price: 0,
    change: 0,
    changeRate: 0,
    volume: 0,
  };
}
