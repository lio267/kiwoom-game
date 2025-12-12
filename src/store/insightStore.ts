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

/** 정적 인사이트 기본 좋아요 수 (데모용) */
const BASE_LIKE_COUNTS: Record<string, number> = {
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

/**
 * ID 기반 안정적인 해시 생성 (동적 인사이트용)
 * 같은 ID면 항상 같은 숫자 반환
 */
function getStableHashCount(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 32bit 정수로 변환
  }
  // 10 ~ 59 범위의 양수로 변환
  return Math.abs(hash % 50) + 10;
}

interface InsightState {
  /** 좋아요한 인사이트 ID 목록 */
  likedIds: string[];
  /** 저장한 인사이트 ID 목록 */
  savedIds: string[];
  /** 최근 본 인사이트 ID 목록 (최대 20개) */
  recentViewedIds: string[];
  /** 현재 필터 상태 */
  filters: InsightFilters;
  /** 좋아요 수 조정값 (사용자 조작으로 인한 증감) */
  likeCountDeltas: Record<string, number>;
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
  /** 좋아요 수 조회 (기본값 + 사용자 조작) */
  getLikeCount: (id: string) => number;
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
      likeCountDeltas: {},

      // Actions
      toggleLike: (id) => {
        const { likedIds, likeCountDeltas } = get();
        const isCurrentlyLiked = likedIds.includes(id);
        const currentDelta = likeCountDeltas[id] ?? 0;

        if (isCurrentlyLiked) {
          // 좋아요 취소: delta -1
          set({
            likedIds: likedIds.filter((likedId) => likedId !== id),
            likeCountDeltas: { ...likeCountDeltas, [id]: currentDelta - 1 },
          });
        } else {
          // 좋아요 추가: delta +1
          set({
            likedIds: [...likedIds, id],
            likeCountDeltas: { ...likeCountDeltas, [id]: currentDelta + 1 },
          });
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

      getLikeCount: (id) => {
        const { likeCountDeltas } = get();
        // 기본 카운트 (정적 인사이트는 고정값, 동적은 해시 기반)
        const baseCount = BASE_LIKE_COUNTS[id] ?? getStableHashCount(id);
        // 사용자 조작으로 인한 증감
        const delta = likeCountDeltas[id] ?? 0;
        return Math.max(0, baseCount + delta);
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
        likeCountDeltas: state.likeCountDeltas,
        // filters는 세션 간 유지하지 않음 (매번 기본값으로 시작)
      }),
    }
  )
);

/**
 * 좋아요 수 조회 (컴포넌트 외부에서 사용)
 * @deprecated useInsightStore().getLikeCount() 사용 권장
 */
export function getLikeCount(id: string): number {
  const baseCount = BASE_LIKE_COUNTS[id] ?? getStableHashCount(id);
  return baseCount;
}
