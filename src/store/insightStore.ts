/**
 * 인사이트 피드 상태 관리 (Zustand + localStorage)
 *
 * 좋아요/저장 상태를 관리하며,
 * /insights, /stocks, /compare 어디서든 동일한 상태를 공유합니다.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { InsightFilters } from "@/types";

/** localStorage 키 */
const INSIGHT_STORE_KEY = "liv_insight_store_v1";

interface InsightState {
  /** 좋아요한 인사이트 ID 목록 */
  likedIds: string[];
  /** 저장한 인사이트 ID 목록 */
  savedIds: string[];
  /** 최근 본 인사이트 ID 목록 (최대 20개) */
  recentViewedIds: string[];
  /** 현재 필터 상태 */
  filters: InsightFilters;
}

interface InsightActions {
  /** 좋아요 토글 */
  toggleLike: (id: string) => void;
  /** 저장 토글 */
  toggleSave: (id: string) => void;
  /** 좋아요 여부 확인 */
  isLiked: (id: string) => boolean;
  /** 저장 여부 확인 */
  isSaved: (id: string) => boolean;
  /** 최근 본 인사이트 추가 */
  addRecentViewed: (id: string) => void;
  /** 필터 업데이트 */
  setFilters: (filters: Partial<InsightFilters>) => void;
  /** 필터 초기화 */
  resetFilters: () => void;
}

const DEFAULT_FILTERS: InsightFilters = {
  period: "all",
  type: "all",
  tag: "all",
  sort: "recommended",
  savedOnly: false,
};

const MAX_RECENT_VIEWED = 20;

export const useInsightStore = create<InsightState & InsightActions>()(
  persist(
    (set, get) => ({
      // State
      likedIds: [],
      savedIds: [],
      recentViewedIds: [],
      filters: DEFAULT_FILTERS,

      // Actions
      toggleLike: (id) => {
        const { likedIds } = get();
        const isCurrentlyLiked = likedIds.includes(id);

        if (isCurrentlyLiked) {
          set({ likedIds: likedIds.filter((likedId) => likedId !== id) });
        } else {
          set({ likedIds: [...likedIds, id] });
        }
      },

      toggleSave: (id) => {
        const { savedIds } = get();
        const isCurrentlySaved = savedIds.includes(id);

        if (isCurrentlySaved) {
          set({ savedIds: savedIds.filter((savedId) => savedId !== id) });
        } else {
          set({ savedIds: [...savedIds, id] });
        }
      },

      isLiked: (id) => {
        return get().likedIds.includes(id);
      },

      isSaved: (id) => {
        return get().savedIds.includes(id);
      },

      addRecentViewed: (id) => {
        const { recentViewedIds } = get();

        // 이미 있으면 맨 앞으로 이동
        const filtered = recentViewedIds.filter((viewedId) => viewedId !== id);
        const updated = [id, ...filtered].slice(0, MAX_RECENT_VIEWED);

        set({ recentViewedIds: updated });
      },

      setFilters: (newFilters) => {
        const { filters } = get();
        set({ filters: { ...filters, ...newFilters } });
      },

      resetFilters: () => {
        set({ filters: DEFAULT_FILTERS });
      },
    }),
    {
      name: INSIGHT_STORE_KEY,
      partialize: (state) => ({
        likedIds: state.likedIds,
        savedIds: state.savedIds,
        recentViewedIds: state.recentViewedIds,
        // filters는 세션 간 유지하지 않음 (매번 기본값으로 시작)
      }),
    }
  )
);

/**
 * 좋아요 수 조회 (모의 데이터)
 * 실제 서비스에서는 서버에서 집계
 */
export function getLikeCount(id: string): number {
  // 정적 인사이트는 기본 좋아요 수 부여 (데모용)
  const baseCounts: Record<string, number> = {
    "static-1": 128,
    "static-2": 95,
    "static-3": 67,
    "static-4": 54,
    "static-5": 89,
    "static-6": 42,
    "static-7": 73,
    "static-8": 61,
    "static-9": 38,
  };

  return baseCounts[id] ?? Math.floor(Math.random() * 50) + 10;
}
