/**
 * 게임 스토어와 가챠 시스템 연결 어댑터
 * 기존 게임 로직을 수정하지 않고 가챠 효과를 적용
 */

import { useModifierStore } from "../stores/modifierStore";
import { useHeroStore, type SkillActivation } from "../stores/heroStore";
import { useItemStore, type ItemUseResult } from "../stores/itemStore";
import { getHeroById } from "../data/heroes";
import type { Modifier, SkillEffect, ItemEffect, HeroGrade, MaintenanceResult, Deck } from "../types";
import { MAINTENANCE_CONFIG } from "../types";

// ============================================
// 게임 스토어 인터페이스 (의존성 주입용)
// ============================================

export interface GameStoreInterface {
  gold: number;
  coreHp: number;
  maxCoreHp: number;
  phase: "idle" | "prep" | "combat" | "gameover";
  setGold: (gold: number) => void;
  setCoreHp: (hp: number) => void;
  addGold: (amount: number) => void;
}

// ============================================
// 어댑터 함수들
// ============================================

/**
 * 골드 소비 함수 생성 (가챠/상점용)
 */
export function createSpendGold(
  getState: () => GameStoreInterface,
  setState: (gold: number) => void
): (amount: number) => boolean {
  return (amount: number) => {
    const state = getState();
    if (state.gold < amount) return false;
    setState(state.gold - amount);
    return true;
  };
}

/**
 * 타워 데미지 계산에 모디파이어 적용
 */
export function applyDamageModifier(baseDamage: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("tower_damage");
  return Math.floor(baseDamage * multiplier);
}

/**
 * 타워 공격속도 계산에 모디파이어 적용
 * @returns 발사 간격 (ms) - 낮을수록 빠름
 */
export function applyAttackSpeedModifier(baseInterval: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("tower_attack_speed");
  // 공격속도가 높으면 간격이 줄어듦
  return Math.floor(baseInterval / multiplier);
}

/**
 * 타워 사거리 계산에 모디파이어 적용
 */
export function applyRangeModifier(baseRange: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("tower_range");
  return Math.floor(baseRange * multiplier);
}

/**
 * 적 이동속도 계산에 모디파이어 적용
 */
export function applyEnemySpeedModifier(baseSpeed: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("enemy_speed");
  return baseSpeed * multiplier;
}

/**
 * 골드 보상 계산에 모디파이어 적용
 */
export function applyGoldRewardModifier(baseGold: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("gold_reward");
  return Math.floor(baseGold * multiplier);
}

/**
 * 유지비 계산에 모디파이어 적용
 */
export function applyMaintenanceCostModifier(baseCost: number): number {
  const multiplier = useModifierStore.getState().getModifierValue("maintenance_cost");
  return Math.floor(baseCost * multiplier);
}

/**
 * 덱 영웅 기반 유지비 계산
 * @param deck - 현재 덱 상태
 * @param towerCount - 배치된 타워 수
 * @param waveModifier - 웨이브별 유지비 배율
 * @returns 계산된 유지비 상세
 */
export function calculateHeroMaintenance(
  deck: Deck,
  towerCount: number,
  waveModifier: number = 1.0
): {
  baseCost: number;
  gradeBonus: number;
  flatDelta: number;
  multiplier: number;
  finalCost: number;
} {
  // 덱 영웅 정보 수집
  const deckHeroes = deck
    .filter((slot) => slot.heroId !== null)
    .map((slot) => getHeroById(slot.heroId!))
    .filter(Boolean);

  // 기본 유지비: 타워 + 덱 영웅
  const towerCost = towerCount * MAINTENANCE_CONFIG.towerCostPerUnit;
  const heroCost = deckHeroes.length * MAINTENANCE_CONFIG.heroCostPerUnit;
  const baseCost = towerCost + heroCost;

  // 등급별 가중치
  const gradeBonus = deckHeroes.reduce((sum, hero) => {
    if (!hero) return sum;
    return sum + MAINTENANCE_CONFIG.gradeWeights[hero.grade as HeroGrade];
  }, 0);

  // 아이템/모디파이어 효과 (현재는 기본값)
  const flatDelta = 0;

  // 최종 배율: 웨이브 배율 × 가챠 모디파이어 배율
  const gachaMultiplier = useModifierStore.getState().getModifierValue("maintenance_cost");
  const multiplier = waveModifier * gachaMultiplier;

  // 최종 유지비 계산
  const finalCost = Math.max(
    0,
    Math.floor((baseCost + gradeBonus + flatDelta) * multiplier)
  );

  return {
    baseCost,
    gradeBonus,
    flatDelta,
    multiplier,
    finalCost,
  };
}

// ============================================
// 스킬 효과 처리
// ============================================

/**
 * 액티브 스킬 효과 처리
 */
export function processSkillEffect(
  effect: SkillEffect,
  gameState: GameStoreInterface
): void {
  switch (effect.type) {
    case "damage_boost":
      useModifierStore.getState().addTimedModifier(
        { target: "tower_damage", operation: "multiply", value: 1 + effect.value },
        effect.duration,
        "active_skill"
      );
      break;

    case "speed_debuff":
      useModifierStore.getState().addTimedModifier(
        { target: "enemy_speed", operation: "multiply", value: 1 - effect.value },
        effect.duration,
        "active_skill"
      );
      break;

    case "gold_boost":
      useModifierStore.getState().addTimedModifier(
        { target: "gold_reward", operation: "multiply", value: 1 + effect.value },
        effect.duration,
        "active_skill"
      );
      break;

    case "heal":
      const newHp = Math.min(
        gameState.coreHp + effect.value,
        gameState.maxCoreHp
      );
      gameState.setCoreHp(newHp);
      break;

    case "instant_damage":
      // 전체 적에게 데미지는 게임 루프에서 처리 필요
      // 여기서는 이벤트를 발생시키거나 상태를 설정
      break;

    case "shield":
      // 보호막은 별도 상태로 관리 필요
      break;

    case "instant_gold":
      gameState.addGold(effect.value);
      break;
  }
}

/**
 * 아이템 효과 처리
 */
export function processItemEffect(
  effect: ItemEffect,
  gameState: GameStoreInterface
): void {
  switch (effect.type) {
    case "instant_heal":
      const newHp = Math.min(
        gameState.coreHp + effect.value,
        gameState.maxCoreHp
      );
      gameState.setCoreHp(newHp);
      break;

    case "instant_gold":
      gameState.addGold(effect.value);
      break;

    case "temp_boost":
      for (const mod of effect.modifiers) {
        useModifierStore.getState().addTimedModifier(
          mod,
          effect.duration,
          "consumable_item"
        );
      }
      break;

    case "modifier":
      // 장비형은 자동으로 적용됨 (equipmentModifiers)
      break;
  }
}

// ============================================
// 게임 루프 통합
// ============================================

/**
 * 매 프레임 호출하여 시간 기반 업데이트 수행
 */
export function updateGachaSystems(deltaMs: number): void {
  // 스킬 쿨다운 업데이트
  useHeroStore.getState().updateCooldowns(deltaMs);

  // 임시 모디파이어 만료 체크
  useModifierStore.getState().updateTimedModifiers(Date.now());
}

/**
 * 웨이브 시작 시 호출
 */
export function onWaveStart(): void {
  // 필요시 웨이브 시작 이벤트 처리
}

/**
 * 웨이브 종료 시 호출
 */
export function onWaveEnd(): void {
  // 임시 버프 정리 (선택적)
}

/**
 * 게임 리셋 시 호출
 */
export function onGameReset(): void {
  useModifierStore.getState().clearAllTimedModifiers();
  // 스킬 쿨다운은 유지 (덱 상태는 persist됨)
}
