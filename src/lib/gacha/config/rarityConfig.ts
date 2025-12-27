/**
 * RARITY_CONFIG - 등급 관련 모든 상수의 단일 소스
 *
 * 모든 등급 관련 값은 이 파일에서만 정의됩니다.
 * 다른 파일에서는 이 설정을 import하여 사용합니다.
 */

import type { HeroGrade } from "../types";

// ============================================
// 등급별 설정 인터페이스
// ============================================

export interface GradeConfig {
  /** 뽑기 확률 (합계 = 1.0) */
  drawProbability: number;
  /** 중복 시 조각 보상 */
  shardReward: number;
  /** 유지비 추가 비용 */
  maintenanceExtraCost: number;
  /** 스탯 배율 */
  statMultiplier: {
    damage: number;
    attackSpeed: number; // 값이 높을수록 빠름 (간격이 짧음)
    range: number;
    critChance: number;
    critDamage: number;
  };
  /** 배치 비용 (골드) */
  deployCost: number;
  /** 등급 표시 색상 */
  color: string;
  /** 등급 배경 색상 */
  bgColor: string;
}

// ============================================
// RARITY_CONFIG - 등급별 전체 설정
// ============================================

export const RARITY_CONFIG: Record<HeroGrade, GradeConfig> = {
  C: {
    drawProbability: 0.50,
    shardReward: 5,
    maintenanceExtraCost: 0,
    statMultiplier: {
      damage: 1.0,
      attackSpeed: 1.0,
      range: 1.0,
      critChance: 0.05,
      critDamage: 1.5,
    },
    deployCost: 0,
    color: "text-gray-400",
    bgColor: "border-gray-500/30 bg-gray-500/10",
  },
  B: {
    drawProbability: 0.30,
    shardReward: 10,
    maintenanceExtraCost: 2,
    statMultiplier: {
      damage: 1.15,
      attackSpeed: 1.1,
      range: 1.05,
      critChance: 0.08,
      critDamage: 1.6,
    },
    deployCost: 0,
    color: "text-green-400",
    bgColor: "border-green-500/30 bg-green-500/10",
  },
  A: {
    drawProbability: 0.15,
    shardReward: 20,
    maintenanceExtraCost: 4,
    statMultiplier: {
      damage: 1.35,
      attackSpeed: 1.2,
      range: 1.1,
      critChance: 0.12,
      critDamage: 1.8,
    },
    deployCost: 0,
    color: "text-blue-400",
    bgColor: "border-blue-500/30 bg-blue-500/10",
  },
  S: {
    drawProbability: 0.04,
    shardReward: 35,
    maintenanceExtraCost: 7,
    statMultiplier: {
      damage: 1.6,
      attackSpeed: 1.35,
      range: 1.15,
      critChance: 0.18,
      critDamage: 2.0,
    },
    deployCost: 0,
    color: "text-purple-400",
    bgColor: "border-purple-500/30 bg-purple-500/10",
  },
  SS: {
    drawProbability: 0.01,
    shardReward: 60,
    maintenanceExtraCost: 10,
    statMultiplier: {
      damage: 2.0,
      attackSpeed: 1.5,
      range: 1.25,
      critChance: 0.25,
      critDamage: 2.5,
    },
    deployCost: 0,
    color: "text-amber-400",
    bgColor: "border-amber-500/30 bg-amber-500/10",
  },
};

// ============================================
// 별(Star) 레벨별 배율
// ============================================

export const STAR_MULTIPLIERS: Record<number, number> = {
  1: 1.0,    // 1성 기본
  2: 1.15,   // 2성 +15%
  3: 1.35,   // 3성 +35%
  4: 1.6,    // 4성 +60%
  5: 2.0,    // 5성 +100%
};

// ============================================
// 레벨 성장 배율
// ============================================

export const LEVEL_GROWTH = {
  /** 레벨당 스탯 증가량 (%) */
  perLevel: 0.02, // 레벨당 2% 증가
  /** 최대 레벨 */
  maxLevel: 50,
};

// ============================================
// 기타 가챠 상수
// ============================================

export const GACHA_CONSTANTS = {
  /** 1회 뽑기 비용 */
  singleCost: 100,
  /** 10회 뽑기 비용 (10% 할인) */
  tenPullCost: 900,
  /** 소프트 천장 시작 */
  softPityStart: 60,
  /** 하드 천장 (확정) */
  hardPity: 80,
  /** 소프트 천장 확률 증가량 */
  softPityIncrement: 0.004, // 0.4%씩
};

// ============================================
// 별 승급 비용
// ============================================

export const STAR_UPGRADE_COSTS: Record<number, number> = {
  1: 30,   // 1성 -> 2성
  2: 60,   // 2성 -> 3성
  3: 100,  // 3성 -> 4성
  4: 150,  // 4성 -> 5성
};

// ============================================
// 불변성 검사 (개발 모드)
// ============================================

export interface InvariantCheckResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function checkRarityInvariants(): InvariantCheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. 확률 합계 검사
  const probabilitySum = Object.values(RARITY_CONFIG)
    .reduce((sum, cfg) => sum + cfg.drawProbability, 0);

  if (Math.abs(probabilitySum - 1.0) > 0.0001) {
    errors.push(`확률 합계가 1.0이 아닙니다: ${probabilitySum.toFixed(4)}`);
  }

  // 2. 개별 확률 검사
  for (const [grade, cfg] of Object.entries(RARITY_CONFIG)) {
    if (cfg.drawProbability < 0 || cfg.drawProbability > 1) {
      errors.push(`${grade}급 확률이 유효하지 않습니다: ${cfg.drawProbability}`);
    }
    if (cfg.shardReward <= 0) {
      warnings.push(`${grade}급 조각 보상이 0 이하입니다: ${cfg.shardReward}`);
    }
    if (cfg.statMultiplier.damage <= 0) {
      errors.push(`${grade}급 데미지 배율이 0 이하입니다`);
    }
  }

  // 3. 별 승급 비용 검사
  for (let star = 1; star <= 4; star++) {
    if (!STAR_UPGRADE_COSTS[star] || STAR_UPGRADE_COSTS[star] <= 0) {
      errors.push(`${star}성 승급 비용이 유효하지 않습니다`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

// ============================================
// 헬퍼 함수
// ============================================

/** 등급으로 확률 가져오기 */
export function getDrawProbability(grade: HeroGrade): number {
  return RARITY_CONFIG[grade].drawProbability;
}

/** 등급으로 조각 보상 가져오기 */
export function getShardReward(grade: HeroGrade): number {
  return RARITY_CONFIG[grade].shardReward;
}

/** 등급으로 스탯 배율 가져오기 */
export function getStatMultiplier(grade: HeroGrade) {
  return RARITY_CONFIG[grade].statMultiplier;
}

/** 별 수로 배율 가져오기 */
export function getStarMultiplier(stars: number): number {
  return STAR_MULTIPLIERS[Math.min(5, Math.max(1, stars))] ?? 1.0;
}

/** 레벨로 배율 가져오기 */
export function getLevelMultiplier(level: number): number {
  const clampedLevel = Math.min(LEVEL_GROWTH.maxLevel, Math.max(1, level));
  return 1 + (clampedLevel - 1) * LEVEL_GROWTH.perLevel;
}
