/**
 * 카드 스토어
 *
 * 전략 카드 보유/장착/가챠 상태 관리
 * localStorage persist 지원
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  CardStoreState,
  OwnedCard,
  EquippedCards,
  PullResult,
  CardRarity,
  ComputedModifiers,
} from "../types";
import {
  MAX_EQUIP_SLOTS,
  RARITY_PROBABILITIES,
  PITY_CONFIG,
  PULL_COST,
  DUPLICATE_SHARDS,
  LEVEL_UP_SHARDS,
  DEFAULT_MODIFIERS,
} from "../types";
import { STRATEGY_CARDS, getCardById, getCardsByRarity } from "../data/cards";
import { computeActiveModifiers } from "../utils/cardEffects";

// ============================================
// 스토어 액션 인터페이스
// ============================================

interface CardStoreActions {
  // 가챠
  pullSingle: () => PullResult | null;
  pullTen: () => PullResult[];
  canPullSingle: (gold: number) => boolean;
  canPullTen: (gold: number) => boolean;

  // 카드 관리
  getOwnedCard: (cardId: string) => OwnedCard | undefined;
  levelUpCard: (cardId: string) => boolean;
  canLevelUp: (cardId: string) => { can: boolean; cost: number; current: number };

  // 장착
  equipCard: (cardId: string, slotIndex: number) => boolean;
  unequipCard: (slotIndex: number) => void;
  swapEquipSlots: (slotA: number, slotB: number) => void;
  isCardEquipped: (cardId: string) => boolean;

  // 모디파이어
  getActiveModifiers: () => ComputedModifiers;

  // 초기화
  resetGachaState: () => void;
  resetAll: () => void;
}

// ============================================
// 초기 상태
// ============================================

const initialState: CardStoreState = {
  ownedCards: [],
  equippedCards: Array(MAX_EQUIP_SLOTS).fill(null),
  gachaState: {
    totalPulls: 0,
    pullsSinceLastSS: 0,
  },
  lastPullResults: [],
};

// ============================================
// RNG 함수
// ============================================

function seededRandom(): number {
  return Math.random();
}

/**
 * 등급 결정 (천장 시스템 포함)
 */
function determineRarity(pullsSinceLastSS: number): CardRarity {
  const roll = seededRandom();

  // 하드 천장: 80회 이상이면 SS 확정
  if (pullsSinceLastSS >= PITY_CONFIG.hardPity) {
    return "SS";
  }

  // 소프트 천장: 60회 이후 SS 확률 증가
  let ssProb = RARITY_PROBABILITIES.SS;
  if (pullsSinceLastSS >= PITY_CONFIG.softPityStart) {
    const extraPulls = pullsSinceLastSS - PITY_CONFIG.softPityStart;
    ssProb += extraPulls * PITY_CONFIG.softPityIncrement;
  }

  // 확률 체크
  let cumulative = 0;

  cumulative += ssProb;
  if (roll < cumulative) return "SS";

  cumulative += RARITY_PROBABILITIES.S;
  if (roll < cumulative) return "S";

  cumulative += RARITY_PROBABILITIES.A;
  if (roll < cumulative) return "A";

  cumulative += RARITY_PROBABILITIES.B;
  if (roll < cumulative) return "B";

  return "C";
}

/**
 * 등급 내에서 랜덤 카드 선택
 */
function selectRandomCard(rarity: CardRarity) {
  const cards = getCardsByRarity(rarity);
  if (cards.length === 0) {
    // 폴백: 전체에서 선택
    return STRATEGY_CARDS[Math.floor(seededRandom() * STRATEGY_CARDS.length)];
  }
  return cards[Math.floor(seededRandom() * cards.length)];
}

// ============================================
// 스토어 생성
// ============================================

export const useCardStore = create<CardStoreState & CardStoreActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ============================================
      // 가챠
      // ============================================

      canPullSingle: (gold: number) => gold >= PULL_COST.single,
      canPullTen: (gold: number) => gold >= PULL_COST.ten,

      pullSingle: () => {
        const state = get();
        const { gachaState, ownedCards } = state;

        // 등급 결정
        const rarity = determineRarity(gachaState.pullsSinceLastSS);
        const card = selectRandomCard(rarity);

        // 보유 여부 체크
        const existingIdx = ownedCards.findIndex((c) => c.cardId === card.id);
        const isNew = existingIdx === -1;

        let newOwnedCards = [...ownedCards];
        let shardsGained: number | undefined;

        if (isNew) {
          // 새 카드 추가
          newOwnedCards.push({
            cardId: card.id,
            level: 1,
            shards: 0,
          });
        } else {
          // 중복: 조각 추가
          shardsGained = DUPLICATE_SHARDS[card.rarity];
          newOwnedCards[existingIdx] = {
            ...newOwnedCards[existingIdx],
            shards: newOwnedCards[existingIdx].shards + shardsGained,
          };
        }

        const result: PullResult = {
          card,
          isNew,
          shardsGained,
        };

        // 상태 업데이트
        set({
          ownedCards: newOwnedCards,
          gachaState: {
            totalPulls: gachaState.totalPulls + 1,
            pullsSinceLastSS:
              rarity === "SS" ? 0 : gachaState.pullsSinceLastSS + 1,
          },
          lastPullResults: [result],
        });

        return result;
      },

      pullTen: () => {
        const state = get();
        let { gachaState, ownedCards } = state;
        const results: PullResult[] = [];
        let newOwnedCards = [...ownedCards];
        let hasAOrHigher = false;

        // 9회 일반 뽑기
        for (let i = 0; i < 9; i++) {
          const rarity = determineRarity(gachaState.pullsSinceLastSS);
          const card = selectRandomCard(rarity);

          if (["A", "S", "SS"].includes(rarity)) {
            hasAOrHigher = true;
          }

          const existingIdx = newOwnedCards.findIndex(
            (c) => c.cardId === card.id
          );
          const isNew = existingIdx === -1;
          let shardsGained: number | undefined;

          if (isNew) {
            newOwnedCards.push({ cardId: card.id, level: 1, shards: 0 });
          } else {
            shardsGained = DUPLICATE_SHARDS[card.rarity];
            newOwnedCards[existingIdx] = {
              ...newOwnedCards[existingIdx],
              shards: newOwnedCards[existingIdx].shards + shardsGained,
            };
          }

          results.push({ card, isNew, shardsGained });

          gachaState = {
            totalPulls: gachaState.totalPulls + 1,
            pullsSinceLastSS:
              rarity === "SS" ? 0 : gachaState.pullsSinceLastSS + 1,
          };
        }

        // 10번째: A 이상 보장 (없었다면)
        let tenthRarity = determineRarity(gachaState.pullsSinceLastSS);
        if (!hasAOrHigher && !["A", "S", "SS"].includes(tenthRarity)) {
          // A, S, SS 중 랜덤 (확률 가중치)
          const roll = seededRandom();
          if (roll < 0.8) tenthRarity = "A";
          else if (roll < 0.95) tenthRarity = "S";
          else tenthRarity = "SS";
        }

        const tenthCard = selectRandomCard(tenthRarity);
        const tenthExistingIdx = newOwnedCards.findIndex(
          (c) => c.cardId === tenthCard.id
        );
        const tenthIsNew = tenthExistingIdx === -1;
        let tenthShardsGained: number | undefined;

        if (tenthIsNew) {
          newOwnedCards.push({ cardId: tenthCard.id, level: 1, shards: 0 });
        } else {
          tenthShardsGained = DUPLICATE_SHARDS[tenthCard.rarity];
          newOwnedCards[tenthExistingIdx] = {
            ...newOwnedCards[tenthExistingIdx],
            shards:
              newOwnedCards[tenthExistingIdx].shards + tenthShardsGained,
          };
        }

        results.push({
          card: tenthCard,
          isNew: tenthIsNew,
          shardsGained: tenthShardsGained,
        });

        // 최종 상태 업데이트
        set({
          ownedCards: newOwnedCards,
          gachaState: {
            totalPulls: gachaState.totalPulls + 1,
            pullsSinceLastSS:
              tenthRarity === "SS" ? 0 : gachaState.pullsSinceLastSS + 1,
          },
          lastPullResults: results,
        });

        return results;
      },

      // ============================================
      // 카드 관리
      // ============================================

      getOwnedCard: (cardId: string) => {
        return get().ownedCards.find((c) => c.cardId === cardId);
      },

      canLevelUp: (cardId: string) => {
        const owned = get().ownedCards.find((c) => c.cardId === cardId);
        if (!owned || owned.level >= 5) {
          return { can: false, cost: 0, current: owned?.shards ?? 0 };
        }
        const cost = LEVEL_UP_SHARDS[owned.level];
        return {
          can: owned.shards >= cost,
          cost,
          current: owned.shards,
        };
      },

      levelUpCard: (cardId: string) => {
        const { ownedCards } = get();
        const idx = ownedCards.findIndex((c) => c.cardId === cardId);
        if (idx === -1) return false;

        const owned = ownedCards[idx];
        if (owned.level >= 5) return false;

        const cost = LEVEL_UP_SHARDS[owned.level];
        if (owned.shards < cost) return false;

        const newOwnedCards = [...ownedCards];
        newOwnedCards[idx] = {
          ...owned,
          level: owned.level + 1,
          shards: owned.shards - cost,
        };

        set({ ownedCards: newOwnedCards });
        return true;
      },

      // ============================================
      // 장착
      // ============================================

      equipCard: (cardId: string, slotIndex: number) => {
        if (slotIndex < 0 || slotIndex >= MAX_EQUIP_SLOTS) return false;

        const { ownedCards, equippedCards } = get();

        // 보유 카드인지 확인
        const hasCard = ownedCards.some((c) => c.cardId === cardId);
        if (!hasCard) return false;

        // 이미 장착된 카드인지 확인
        const existingSlot = equippedCards.indexOf(cardId);
        if (existingSlot !== -1) {
          // 다른 슬롯에 있으면 스왑
          if (existingSlot !== slotIndex) {
            const newEquipped = [...equippedCards] as EquippedCards;
            newEquipped[existingSlot] = equippedCards[slotIndex];
            newEquipped[slotIndex] = cardId;
            set({ equippedCards: newEquipped });
          }
          return true;
        }

        // 새로 장착
        const newEquipped = [...equippedCards] as EquippedCards;
        newEquipped[slotIndex] = cardId;
        set({ equippedCards: newEquipped });
        return true;
      },

      unequipCard: (slotIndex: number) => {
        if (slotIndex < 0 || slotIndex >= MAX_EQUIP_SLOTS) return;

        const { equippedCards } = get();
        const newEquipped = [...equippedCards] as EquippedCards;
        newEquipped[slotIndex] = null;
        set({ equippedCards: newEquipped });
      },

      swapEquipSlots: (slotA: number, slotB: number) => {
        if (
          slotA < 0 ||
          slotA >= MAX_EQUIP_SLOTS ||
          slotB < 0 ||
          slotB >= MAX_EQUIP_SLOTS
        )
          return;

        const { equippedCards } = get();
        const newEquipped = [...equippedCards] as EquippedCards;
        [newEquipped[slotA], newEquipped[slotB]] = [
          newEquipped[slotB],
          newEquipped[slotA],
        ];
        set({ equippedCards: newEquipped });
      },

      isCardEquipped: (cardId: string) => {
        return get().equippedCards.includes(cardId);
      },

      // ============================================
      // 모디파이어
      // ============================================

      getActiveModifiers: () => {
        const { equippedCards, ownedCards } = get();
        return computeActiveModifiers(equippedCards, ownedCards);
      },

      // ============================================
      // 초기화
      // ============================================

      resetGachaState: () => {
        set({
          gachaState: { totalPulls: 0, pullsSinceLastSS: 0 },
          lastPullResults: [],
        });
      },

      resetAll: () => {
        set(initialState);
      },
    }),
    {
      name: "liv-defense:cards",
      version: 2, // 버전 업: 장비 슬롯 5개 보장
      partialize: (state) => ({
        ownedCards: state.ownedCards,
        equippedCards: state.equippedCards,
        gachaState: state.gachaState,
      }),
      // rehydration 시 equippedCards 길이 검증
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CardStoreState>;

        // equippedCards 배열 길이 검증 및 수정
        let equippedCards: EquippedCards = Array(MAX_EQUIP_SLOTS).fill(null);
        if (persisted.equippedCards && Array.isArray(persisted.equippedCards)) {
          for (let i = 0; i < Math.min(persisted.equippedCards.length, MAX_EQUIP_SLOTS); i++) {
            equippedCards[i] = persisted.equippedCards[i];
          }
        }

        return {
          ...currentState,
          ...persisted,
          equippedCards, // 검증된 배열로 덮어쓰기
        };
      },
      migrate: (persistedState, version) => {
        const state = persistedState as CardStoreState;

        // equippedCards 배열이 5개 미만이면 null로 채우기
        if (!state.equippedCards || state.equippedCards.length < MAX_EQUIP_SLOTS) {
          const newEquipped: EquippedCards = Array(MAX_EQUIP_SLOTS).fill(null);
          if (state.equippedCards) {
            for (let i = 0; i < Math.min(state.equippedCards.length, MAX_EQUIP_SLOTS); i++) {
              newEquipped[i] = state.equippedCards[i];
            }
          }
          state.equippedCards = newEquipped;
        }

        // equippedCards 배열이 5개 초과면 자르기
        if (state.equippedCards.length > MAX_EQUIP_SLOTS) {
          state.equippedCards = state.equippedCards.slice(0, MAX_EQUIP_SLOTS);
        }

        return state;
      },
    }
  )
);

// ============================================
// 유틸리티 훅/함수
// ============================================

/**
 * 보유 카드 수
 */
export function getOwnedCardCount(): number {
  return useCardStore.getState().ownedCards.length;
}

/**
 * 장착된 카드 수
 */
export function getEquippedCardCount(): number {
  return useCardStore.getState().equippedCards.filter((c) => c !== null).length;
}

/**
 * 현재 모디파이어 (React 외부에서 사용)
 */
export function getCurrentModifiers(): ComputedModifiers {
  return useCardStore.getState().getActiveModifiers();
}

/**
 * 기본 모디파이어 (효과 없음)
 */
export { DEFAULT_MODIFIERS };
