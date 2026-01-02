/**
 * 게임 스토어와 가챠 시스템 연결 어댑터
 *
 * 영웅 카드/유물/유지비 시스템 제거됨
 * 아이템/장비 모디파이어만 처리
 */

import { useModifierStore } from "../stores/modifierStore";
import { useItemStore } from "../stores/itemStore";
import type { Modifier, ItemEffect } from "../types";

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
 * 아이템 효과 처리
 */
export function processItemEffect(
  effect: ItemEffect,
  gameState: GameStoreInterface
): void {
  switch (effect.type) {
    case "instant_heal": {
      const newHp = Math.min(
        gameState.coreHp + effect.value,
        gameState.maxCoreHp
      );
      gameState.setCoreHp(newHp);
      break;
    }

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
}

// ============================================
// 하위 호환성 스텁 (제거된 시스템)
// ============================================

/**
 * 유지비 계산 결과 타입 (스텁)
 */
export interface MaintenanceResult {
  baseCost: number;
  modifiedCost: number;
  finalCost: number;
  paid: number;       // 지불한 금액
  unpaid: number;     // 미지불 금액
  hpDamage: number;   // HP 패널티
  wave: number;
  waveNumber: number;
  modifier: number;
  goldBefore: number;
  goldAfter: number;
  timestamp: number;
}

/**
 * 배치된 영웅 타입 (스텁)
 */
export interface DeployedHero {
  id: string;
  instanceId: string;
  x: number;
  y: number;
}

/**
 * 영웅 발사체 타입 (스텁)
 */
export interface HeroProjectile {
  id: string;
  heroId: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  damage: number;
  speed: number;
}

/**
 * 유지비 비용 적용 (스텁 - 항상 0 반환)
 */
export function applyMaintenanceCostModifier(baseCost: number): number {
  return 0;
}

/**
 * 영웅 유지비 계산 (스텁 - 항상 0 반환)
 */
export function calculateHeroMaintenance(
  towerSlots: unknown[],
  gold: number,
  waveModifier: number
): MaintenanceResult {
  return {
    baseCost: 0,
    modifiedCost: 0,
    finalCost: 0,
    paid: 0,
    unpaid: 0,
    hpDamage: 0,
    wave: 0,
    waveNumber: 0,
    modifier: 1,
    goldBefore: gold,
    goldAfter: gold,
    timestamp: Date.now(),
  };
}

/**
 * 영웅 공격 결과 타입 (스텁)
 */
export interface HeroAttackResult {
  projectile: {
    id: string;
    x: number;
    y: number;
    targetId: string;
    speed: number;
    damage: number;
  };
  isCrit: boolean;
  heroInstanceId: string;
  targetId: string;
}

/**
 * 영웅 전투 업데이트 (스텁 - 빈 배열 반환)
 */
export function updateHeroCombat(
  _deployedHeroes: unknown[],
  _enemies: unknown[],
  _currentTime: number
): HeroAttackResult[] {
  return [];
}

/**
 * 게임오버 시 영웅 정리 (스텁 - 아무것도 하지 않음)
 */
export function cleanupHeroesOnGameOver(): void {
  // 제거됨
}

/**
 * 영웅 스토어 스텁
 */
export const useHeroStore = {
  getState: () => ({
    deployedHeroes: [] as DeployedHero[],
    deck: [] as unknown[],
  }),
  setState: (_state: unknown) => {},
};

/**
 * 유지비 설정 스텁
 */
export const MAINTENANCE_CONFIG = {
  baseCostPerTower: 0,
  costPerLevel: 0,
  startWave: 999,  // 유지비 시스템 비활성화 (999 웨이브부터 - 사실상 없음)
};
