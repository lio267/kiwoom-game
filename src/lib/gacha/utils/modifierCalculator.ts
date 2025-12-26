/**
 * 모디파이어 계산 유틸리티
 */

import type { Modifier, ModifierTarget } from "../types";

/**
 * 특정 타겟에 대한 모든 모디파이어를 적용한 최종 배수 계산
 */
export function calculateFinalMultiplier(
  modifiers: Modifier[],
  target: ModifierTarget
): number {
  const relevant = modifiers.filter((m) => m.target === target);

  let additive = 0;
  let multiplicative = 1;

  for (const mod of relevant) {
    if (mod.operation === "add") {
      additive += mod.value;
    } else {
      multiplicative *= mod.value;
    }
  }

  // 최종: (1 + additive) * multiplicative
  return (1 + additive) * multiplicative;
}

/**
 * 모디파이어 목록을 타겟별로 그룹화
 */
export function groupModifiersByTarget(
  modifiers: Modifier[]
): Map<ModifierTarget, Modifier[]> {
  const grouped = new Map<ModifierTarget, Modifier[]>();

  for (const mod of modifiers) {
    const existing = grouped.get(mod.target) || [];
    existing.push(mod);
    grouped.set(mod.target, existing);
  }

  return grouped;
}

/**
 * 모디파이어 효과 설명 텍스트 생성
 */
export function describeModifier(modifier: Modifier): string {
  const targetNames: Record<ModifierTarget, string> = {
    tower_damage: "타워 공격력",
    tower_attack_speed: "타워 공격속도",
    tower_range: "타워 사거리",
    enemy_speed: "적 이동속도",
    gold_reward: "골드 획득",
    maintenance_cost: "유지비",
    core_hp_regen: "코어 HP 회복",
  };

  const targetName = targetNames[modifier.target];

  if (modifier.operation === "multiply") {
    const percent = Math.round((modifier.value - 1) * 100);
    const sign = percent >= 0 ? "+" : "";
    return `${targetName} ${sign}${percent}%`;
  } else {
    const sign = modifier.value >= 0 ? "+" : "";
    return `${targetName} ${sign}${modifier.value}`;
  }
}

/**
 * 여러 모디파이어 설명 합치기
 */
export function describeModifiers(modifiers: Modifier[]): string[] {
  return modifiers.map(describeModifier);
}

/**
 * 모디파이어 비교 (정렬용)
 */
export function compareModifiers(a: Modifier, b: Modifier): number {
  // 타겟 순서
  const targetOrder: ModifierTarget[] = [
    "tower_damage",
    "tower_attack_speed",
    "tower_range",
    "gold_reward",
    "maintenance_cost",
    "enemy_speed",
    "core_hp_regen",
  ];

  const aIndex = targetOrder.indexOf(a.target);
  const bIndex = targetOrder.indexOf(b.target);

  if (aIndex !== bIndex) return aIndex - bIndex;

  // 같은 타겟이면 값으로 정렬 (높은 것 먼저)
  return b.value - a.value;
}
