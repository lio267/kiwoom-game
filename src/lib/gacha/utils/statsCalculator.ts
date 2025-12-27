/**
 * 영웅 스탯 계산기
 *
 * computedStats = baseStats * gradeMultiplier * starMultiplier * levelMultiplier
 */

import type { HeroBaseStats, ComputedStats, HeroGrade, OwnedHero, HeroDefinition } from "../types";
import { RARITY_CONFIG, getStarMultiplier, getLevelMultiplier } from "../config/rarityConfig";
import { getHeroById } from "../data/heroes";

// ============================================
// 스탯 계산 함수
// ============================================

/**
 * 영웅의 최종 스탯 계산
 *
 * @param heroDef - 영웅 정의 (baseStats 포함)
 * @param stars - 별 수 (1~5)
 * @param level - 레벨 (1~50)
 * @returns ComputedStats - 계산된 최종 스탯
 */
export function computeHeroStats(
  heroDef: HeroDefinition,
  stars: number = 1,
  level: number = 1
): ComputedStats {
  const { baseStats, grade } = heroDef;
  const gradeConfig = RARITY_CONFIG[grade];
  const gradeMultiplier = gradeConfig.statMultiplier;
  const starMultiplier = getStarMultiplier(stars);
  const levelMultiplier = getLevelMultiplier(level);

  // 최종 스탯 계산
  const damage = Math.floor(
    baseStats.damage * gradeMultiplier.damage * starMultiplier * levelMultiplier
  );

  // 공격속도: 기본값을 나누어서 빨라지게 함
  // attackSpeed가 높을수록 빠르므로, 간격은 줄어듦
  const attackSpeed = Math.floor(
    baseStats.attackSpeed / (gradeMultiplier.attackSpeed * starMultiplier)
  );

  const range = Math.floor(
    baseStats.range * gradeMultiplier.range * starMultiplier
  );

  // 치명타: 배율만 적용 (레벨 영향 없음)
  const critChance = Math.min(
    0.5, // 최대 50%
    baseStats.critChance * gradeMultiplier.critChance / 0.05 // 기준값 대비 배율
  );

  const critDamage = baseStats.critDamage * gradeMultiplier.critDamage / 1.5;

  // DPS 추정치 = (데미지 * (1 + 크리티컬기여)) / 공격간격(초)
  const critContribution = critChance * (critDamage - 1);
  const effectiveDamage = damage * (1 + critContribution);
  const attacksPerSecond = 1000 / attackSpeed;
  const estimatedDps = Math.floor(effectiveDamage * attacksPerSecond);

  return {
    damage,
    attackSpeed,
    range,
    critChance,
    critDamage,
    gradeMultiplier: gradeMultiplier.damage,
    starMultiplier,
    levelMultiplier,
    estimatedDps,
  };
}

/**
 * OwnedHero에서 computedStats 계산
 */
export function computeStatsForOwnedHero(owned: OwnedHero): ComputedStats | null {
  const heroDef = getHeroById(owned.heroId);
  if (!heroDef) return null;

  return computeHeroStats(heroDef, owned.stars, owned.level);
}

/**
 * 스탯 변화 미리보기 (업그레이드 전후 비교)
 */
export function previewStarUpgrade(
  heroDef: HeroDefinition,
  currentStars: number,
  currentLevel: number
): {
  current: ComputedStats;
  upgraded: ComputedStats;
  diff: {
    damage: number;
    attackSpeed: number;
    range: number;
    dps: number;
  };
} {
  const current = computeHeroStats(heroDef, currentStars, currentLevel);
  const upgraded = computeHeroStats(heroDef, currentStars + 1, currentLevel);

  return {
    current,
    upgraded,
    diff: {
      damage: upgraded.damage - current.damage,
      attackSpeed: current.attackSpeed - upgraded.attackSpeed, // 간격이 줄어들면 +
      range: upgraded.range - current.range,
      dps: upgraded.estimatedDps - current.estimatedDps,
    },
  };
}

// ============================================
// 스탯 포맷팅 함수
// ============================================

/**
 * 스탯을 읽기 쉬운 문자열로 변환
 */
export function formatStats(stats: ComputedStats): string[] {
  return [
    `공격력: ${stats.damage}`,
    `공격속도: ${(1000 / stats.attackSpeed).toFixed(1)}/초`,
    `사거리: ${stats.range}`,
    `치명타: ${(stats.critChance * 100).toFixed(0)}% (x${stats.critDamage.toFixed(1)})`,
    `예상 DPS: ${stats.estimatedDps}`,
  ];
}

/**
 * 스탯 요약 (한 줄)
 */
export function summarizeStats(stats: ComputedStats): string {
  return `DMG:${stats.damage} SPD:${(1000 / stats.attackSpeed).toFixed(1)}/s RNG:${stats.range} DPS:${stats.estimatedDps}`;
}

// ============================================
// 불변성 검사
// ============================================

/**
 * 개발 모드에서 스탯 계산 검증
 */
export function validateComputedStats(stats: ComputedStats): string[] {
  const errors: string[] = [];

  if (stats.damage <= 0) {
    errors.push("데미지가 0 이하입니다");
  }
  if (stats.attackSpeed <= 0) {
    errors.push("공격속도가 0 이하입니다");
  }
  if (stats.range <= 0) {
    errors.push("사거리가 0 이하입니다");
  }
  if (stats.critChance < 0 || stats.critChance > 1) {
    errors.push(`치명타 확률이 유효하지 않습니다: ${stats.critChance}`);
  }
  if (stats.critDamage < 1) {
    errors.push(`치명타 배율이 1 미만입니다: ${stats.critDamage}`);
  }
  if (stats.estimatedDps <= 0) {
    errors.push("DPS가 0 이하입니다");
  }

  return errors;
}
