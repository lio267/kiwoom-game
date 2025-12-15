/**
 * 종목 스냅샷 저장소
 * - 마지막 유효한 시세 데이터를 localStorage에 저장
 * - 장 마감/API 실패 시 fallback으로 사용
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StockSnapshot {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number;
  volume: number;
  updatedAt: number; // timestamp
}

interface StockSnapshotState {
  snapshots: Record<string, StockSnapshot>;
  initialized: boolean;

  /** 스냅샷 저장 (유효한 데이터만) */
  saveSnapshot: (snapshot: StockSnapshot) => void;

  /** 여러 스냅샷 일괄 저장 */
  saveSnapshots: (snapshots: StockSnapshot[]) => void;

  /** 스냅샷 조회 */
  getSnapshot: (code: string) => StockSnapshot | null;

  /** 초기화 완료 표시 */
  setInitialized: () => void;
}

// 스냅샷 유효성 검사: price가 0보다 커야 유효
function isValidSnapshot(snapshot: Partial<StockSnapshot>): boolean {
  return (snapshot.price ?? 0) > 0;
}

export const useStockSnapshotStore = create<StockSnapshotState>()(
  persist(
    (set, get) => ({
      snapshots: {},
      initialized: false,

      saveSnapshot: (snapshot) => {
        // 유효한 데이터만 저장
        if (!isValidSnapshot(snapshot)) return;

        set((state) => ({
          snapshots: {
            ...state.snapshots,
            [snapshot.code]: {
              ...snapshot,
              updatedAt: Date.now(),
            },
          },
        }));
      },

      saveSnapshots: (snapshots) => {
        const validSnapshots = snapshots.filter(isValidSnapshot);
        if (validSnapshots.length === 0) return;

        const now = Date.now();
        set((state) => {
          const newSnapshots = { ...state.snapshots };
          for (const snapshot of validSnapshots) {
            newSnapshots[snapshot.code] = {
              ...snapshot,
              updatedAt: now,
            };
          }
          return { snapshots: newSnapshots };
        });
      },

      getSnapshot: (code) => {
        return get().snapshots[code] ?? null;
      },

      setInitialized: () => {
        set({ initialized: true });
      },
    }),
    {
      name: "liv-stock-snapshots-v1",
      // 최대 500개 종목만 저장 (오래된 것부터 삭제)
      onRehydrateStorage: () => (state) => {
        if (state) {
          // 재수화 완료 후 초기화 표시
          state.setInitialized();

          // 스냅샷 개수 제한 (500개 초과 시 오래된 것 삭제)
          const entries = Object.entries(state.snapshots);
          if (entries.length > 500) {
            const sorted = entries.sort(
              ([, a], [, b]) => b.updatedAt - a.updatedAt
            );
            const trimmed = sorted.slice(0, 500);
            state.snapshots = Object.fromEntries(trimmed);
          }
        }
      },
    }
  )
);
