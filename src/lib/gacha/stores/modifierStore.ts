/**
 * 통합 모디파이어 관리 스토어
 * 덱 패시브, 장비, 임시 버프 등 모든 모디파이어를 통합 관리
 */

import { create } from "zustand";
import type { Modifier, TimedModifier, ModifierTarget } from "../types";
import { useHeroStore } from "./heroStore";
import { useItemStore } from "./itemStore";
import { getHeroById } from "../data/heroes";

// ============================================
// 스토어 타입 정의
// ============================================

interface PersistentModifier {
  id: string;
  modifier: Modifier;
  source: string;
}

interface ModifierStoreState {
  // 임시 모디파이어 (스킬, 아이템 사용 등)
  timedModifiers: TimedModifier[];
  // 영구 모디파이어 (카드 장착 등)
  persistentModifiers: PersistentModifier[];

  // 액션
  addTimedModifier: (
    modifier: Modifier,
    durationSec: number,
    source: string
  ) => void;
  updateTimedModifiers: (currentTime: number) => void;
  clearAllTimedModifiers: () => void;

  // 영구 모디파이어 액션
  addModifier: (modifier: Modifier, source: string) => void;
  clearModifiersBySource: (source: string) => void;

  // 계산된 값 조회
  getModifierValue: (target: ModifierTarget) => number;
  getAllModifiers: () => Modifier[];
}

// ============================================
// 모디파이어 계산 헬퍼
// ============================================

function calculateModifierValue(
  modifiers: Modifier[],
  target: ModifierTarget
): number {
  let additive = 0;
  let multiplicative = 1;

  for (const mod of modifiers) {
    if (mod.target !== target) continue;

    if (mod.operation === "add") {
      additive += mod.value;
    } else {
      multiplicative *= mod.value;
    }
  }

  // 최종값 = (1 + additive) * multiplicative
  return (1 + additive) * multiplicative;
}

// ============================================
// 스토어 생성
// ============================================

let modifierIdCounter = 0;

export const useModifierStore = create<ModifierStoreState>((set, get) => ({
  timedModifiers: [],
  persistentModifiers: [],

  addTimedModifier: (modifier, durationSec, source) => {
    const id = `timed_${++modifierIdCounter}`;
    const expiresAt = Date.now() + durationSec * 1000;

    set((state) => ({
      timedModifiers: [
        ...state.timedModifiers,
        { id, modifier, expiresAt, source },
      ],
    }));
  },

  updateTimedModifiers: (currentTime) => {
    set((state) => ({
      timedModifiers: state.timedModifiers.filter(
        (tm) => tm.expiresAt > currentTime
      ),
    }));
  },

  clearAllTimedModifiers: () => {
    set({ timedModifiers: [] });
  },

  // 영구 모디파이어 액션
  addModifier: (modifier, source) => {
    const id = `persistent_${++modifierIdCounter}`;
    set((state) => ({
      persistentModifiers: [
        ...state.persistentModifiers,
        { id, modifier, source },
      ],
    }));
  },

  clearModifiersBySource: (source) => {
    set((state) => ({
      persistentModifiers: state.persistentModifiers.filter(
        (pm) => pm.source !== source
      ),
    }));
  },

  getModifierValue: (target) => {
    const allModifiers = get().getAllModifiers();
    return calculateModifierValue(allModifiers, target);
  },

  getAllModifiers: () => {
    const { timedModifiers, persistentModifiers } = get();
    const allModifiers: Modifier[] = [];

    // 1. 덱 패시브 스킬
    const deck = useHeroStore.getState().deck;
    const ownedHeroes = useHeroStore.getState().ownedHeroes;

    for (const slot of deck) {
      if (!slot.heroId) continue;

      const heroDef = getHeroById(slot.heroId);
      if (!heroDef) continue;

      // 별 수에 따른 패시브 강화 (1성 100%, 5성 150%)
      const owned = ownedHeroes.find((h) => h.heroId === slot.heroId);
      const starMultiplier = owned ? 1 + (owned.stars - 1) * 0.125 : 1;

      for (const mod of heroDef.passiveSkill.modifiers) {
        // multiply 타입인 경우 보너스 부분만 증폭
        if (mod.operation === "multiply") {
          const bonus = mod.value - 1;
          const enhancedBonus = bonus * starMultiplier;
          allModifiers.push({
            ...mod,
            value: 1 + enhancedBonus,
          });
        } else {
          allModifiers.push({
            ...mod,
            value: mod.value * starMultiplier,
          });
        }
      }
    }

    // 2. 장비 모디파이어
    const equipModifiers = useItemStore.getState().getEquipmentModifiers();
    allModifiers.push(...equipModifiers);

    // 3. 임시 모디파이어
    for (const tm of timedModifiers) {
      allModifiers.push(tm.modifier);
    }

    // 4. 영구 모디파이어 (카드 등)
    for (const pm of persistentModifiers) {
      allModifiers.push(pm.modifier);
    }

    return allModifiers;
  },
}));

// ============================================
// 셀렉터 훅
// ============================================

export function useTowerDamageMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("tower_damage"));
}

export function useTowerAttackSpeedMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("tower_attack_speed"));
}

export function useTowerRangeMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("tower_range"));
}

export function useEnemySpeedMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("enemy_speed"));
}

export function useGoldRewardMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("gold_reward"));
}

export function useMaintenanceCostMultiplier(): number {
  return useModifierStore((s) => s.getModifierValue("maintenance_cost"));
}
