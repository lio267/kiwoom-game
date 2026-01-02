/**
 * 카드 효과 엔진
 *
 * 장착된 카드들의 효과를 계산하고 게임에 적용
 */

import type {
  CardEffect,
  ComputedModifiers,
  OwnedCard,
  ModifierTarget,
} from "../types";
import { DEFAULT_MODIFIERS } from "../types";
import { getCardById } from "../data/cards";

// ============================================
// 레벨별 효과 계산
// ============================================

/**
 * 카드 레벨을 반영한 효과 값 계산
 * @param effect 기본 효과
 * @param level 카드 레벨 (1~5)
 */
export function getScaledEffectValue(effect: CardEffect, level: number): number {
  if (level <= 1 || !effect.levelScaling) {
    return effect.value;
  }

  const scalingMultiplier = effect.levelScaling * (level - 1);

  if (effect.operation === "multiply") {
    // 곱연산: 기본값에 스케일링 더하기
    // 예: 1.2 + (0.04 * 2) = 1.28 (레벨 3)
    return effect.value + scalingMultiplier;
  } else {
    // 합연산: 기본값에 스케일링 더하기
    // 예: 15 + (3 * 2) = 21 (레벨 3)
    return effect.value + scalingMultiplier;
  }
}

// ============================================
// 모디파이어 집계
// ============================================

/**
 * 장착된 카드들의 효과를 합산하여 최종 모디파이어 계산
 * @param equippedCardIds 장착된 카드 ID 배열
 * @param ownedCards 보유 카드 목록 (레벨 정보용)
 */
export function computeActiveModifiers(
  equippedCardIds: (string | null)[],
  ownedCards: OwnedCard[]
): ComputedModifiers {
  // 기본값으로 시작
  const modifiers: ComputedModifiers = { ...DEFAULT_MODIFIERS };

  // 합연산과 곱연산 분리 저장
  const additive: Partial<Record<ModifierTarget, number>> = {};
  const multiplicative: Partial<Record<ModifierTarget, number>> = {};

  for (const cardId of equippedCardIds) {
    if (!cardId) continue;

    const cardDef = getCardById(cardId);
    if (!cardDef) continue;

    const owned = ownedCards.find((c) => c.cardId === cardId);
    const level = owned?.level ?? 1;

    for (const effect of cardDef.effects) {
      const value = getScaledEffectValue(effect, level);

      if (effect.operation === "add") {
        additive[effect.target] = (additive[effect.target] ?? 0) + value;
      } else {
        // 곱연산: 누적 곱
        multiplicative[effect.target] =
          (multiplicative[effect.target] ?? 1) * value;
      }
    }
  }

  // 최종 값 계산 (합연산 먼저, 곱연산 나중)
  // tower_damage: (base + additive) * multiplicative
  modifiers.towerDamagePct =
    (1 + (additive.tower_damage ?? 0)) *
    (multiplicative.tower_damage ?? 1);

  modifiers.towerAttackSpeedPct =
    (1 + (additive.tower_attack_speed ?? 0)) *
    (multiplicative.tower_attack_speed ?? 1);

  modifiers.towerRangePct =
    (1 + (additive.tower_range ?? 0)) *
    (multiplicative.tower_range ?? 1);

  modifiers.goldRewardPct =
    (1 + (additive.gold_reward ?? 0)) *
    (multiplicative.gold_reward ?? 1);

  modifiers.enemySpeedPct =
    (1 + (additive.enemy_speed ?? 0)) *
    (multiplicative.enemy_speed ?? 1);

  modifiers.playerDamagePct =
    (1 + (additive.player_damage ?? 0)) *
    (multiplicative.player_damage ?? 1);

  modifiers.playerHpPct =
    (1 + (additive.player_hp ?? 0)) *
    (multiplicative.player_hp ?? 1);

  modifiers.playerCooldownPct =
    (1 + (additive.player_cooldown ?? 0)) *
    (multiplicative.player_cooldown ?? 1);

  // 합연산 전용 (절대값)
  modifiers.coreMaxHpFlat = additive.core_max_hp ?? 0;
  modifiers.waveGoldBonusFlat = additive.wave_gold_bonus ?? 0;

  return modifiers;
}

// ============================================
// 개별 효과 적용 함수들
// ============================================

/**
 * 타워 데미지 계산
 */
export function computeTowerDamage(
  baseDamage: number,
  modifiers: ComputedModifiers
): number {
  return Math.floor(baseDamage * modifiers.towerDamagePct);
}

/**
 * 타워 공격속도 계산 (ms, 낮을수록 빠름)
 */
export function computeTowerFireRate(
  baseFireRate: number,
  modifiers: ComputedModifiers
): number {
  // 공격속도 증가 = fireRate 감소
  return Math.max(100, Math.floor(baseFireRate / modifiers.towerAttackSpeedPct));
}

/**
 * 타워 사거리 계산
 */
export function computeTowerRange(
  baseRange: number,
  modifiers: ComputedModifiers
): number {
  return Math.floor(baseRange * modifiers.towerRangePct);
}

/**
 * 적 이동속도 계산
 */
export function computeEnemySpeed(
  baseSpeed: number,
  modifiers: ComputedModifiers
): number {
  return baseSpeed * modifiers.enemySpeedPct;
}

/**
 * 골드 보상 계산
 */
export function computeGoldReward(
  baseGold: number,
  modifiers: ComputedModifiers
): number {
  return Math.floor(baseGold * modifiers.goldRewardPct);
}

/**
 * 플레이어 영웅 데미지 계산
 */
export function computePlayerDamage(
  baseDamage: number,
  modifiers: ComputedModifiers
): number {
  return Math.floor(baseDamage * modifiers.playerDamagePct);
}

/**
 * 플레이어 영웅 체력 계산
 */
export function computePlayerHp(
  baseHp: number,
  modifiers: ComputedModifiers
): number {
  return Math.floor(baseHp * modifiers.playerHpPct);
}

/**
 * 플레이어 스킬 쿨다운 계산 (ms)
 */
export function computePlayerCooldown(
  baseCooldown: number,
  modifiers: ComputedModifiers
): number {
  return Math.max(1000, Math.floor(baseCooldown * modifiers.playerCooldownPct));
}

/**
 * 코어 최대 체력 계산
 */
export function computeCoreMaxHp(
  baseHp: number,
  modifiers: ComputedModifiers
): number {
  return baseHp + modifiers.coreMaxHpFlat;
}

/**
 * 웨이브 골드 보너스 계산
 */
export function computeWaveGoldBonus(
  baseBonus: number,
  modifiers: ComputedModifiers
): number {
  return baseBonus + modifiers.waveGoldBonusFlat;
}

// ============================================
// 요약 정보
// ============================================

/**
 * 모디파이어 요약 텍스트 생성
 */
export function getModifierSummary(modifiers: ComputedModifiers): string[] {
  const summary: string[] = [];

  if (modifiers.towerDamagePct !== 1) {
    const pct = ((modifiers.towerDamagePct - 1) * 100).toFixed(0);
    summary.push(`타워 공격력 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.towerAttackSpeedPct !== 1) {
    const pct = ((modifiers.towerAttackSpeedPct - 1) * 100).toFixed(0);
    summary.push(`타워 공격속도 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.towerRangePct !== 1) {
    const pct = ((modifiers.towerRangePct - 1) * 100).toFixed(0);
    summary.push(`타워 사거리 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.goldRewardPct !== 1) {
    const pct = ((modifiers.goldRewardPct - 1) * 100).toFixed(0);
    summary.push(`골드 보상 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.enemySpeedPct !== 1) {
    const pct = ((modifiers.enemySpeedPct - 1) * 100).toFixed(0);
    summary.push(`적 이동속도 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.playerDamagePct !== 1) {
    const pct = ((modifiers.playerDamagePct - 1) * 100).toFixed(0);
    summary.push(`영웅 공격력 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.playerHpPct !== 1) {
    const pct = ((modifiers.playerHpPct - 1) * 100).toFixed(0);
    summary.push(`영웅 체력 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.playerCooldownPct !== 1) {
    const pct = ((modifiers.playerCooldownPct - 1) * 100).toFixed(0);
    summary.push(`스킬 쿨다운 ${+pct > 0 ? "+" : ""}${pct}%`);
  }

  if (modifiers.coreMaxHpFlat !== 0) {
    summary.push(`코어 체력 +${modifiers.coreMaxHpFlat}`);
  }

  if (modifiers.waveGoldBonusFlat !== 0) {
    summary.push(`웨이브 보너스 +${modifiers.waveGoldBonusFlat}`);
  }

  return summary;
}
