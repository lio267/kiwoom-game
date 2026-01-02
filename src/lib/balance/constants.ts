/**
 * Portfolio Defense - 밸런스 상수 통합 관리
 *
 * "파오캐(워크래프트 유즈맵)식 노가다/성장 체감" 밸런스
 * - 초반 타이트한 경제 (타워 1개만 가능)
 * - 업그레이드 비용 급격한 지수 상승
 * - 업그레이드 효과 확실한 체감
 * - 적 난이도 비례 상승
 */

import type { TowerType, EnemyType } from "@/app/practice/store/useGameStore";

// ============================================
// 1. 기본 경제 설정 (초반 타이트하게)
// ============================================

/** 게임 시작 골드 - 최소 타워 1개만 건설 가능 */
export const STARTING_GOLD = 100;

/** 타워 기본 건설 비용 (경제적으로 초반 1개 제한) */
export const TOWER_BUILD_COSTS: Record<TowerType, number> = {
  STABILITY: 95,    // 안정형: 가장 저렴 (시작골드로 딱 1개)
  GROWTH: 120,      // 성장형: 중간
  AGGRESSIVE: 150,  // 기회추구형: 가장 비쌈
};

/** 추가 타워 건설 비용 증가 (n번째 타워) */
export const ADDITIONAL_TOWER_COST_MULTIPLIER = 1.15; // 15%씩 증가

// ============================================
// 2. 업그레이드 비용 설정 (선형 증가)
// ============================================

/**
 * 업그레이드 비용 설정
 * - STABILITY: 800, 1200, 1600, 2000... (+400씩)
 * - GROWTH: 1200, 2400, 3600... (+1200씩)
 * - AGGRESSIVE: 3000, 6000, 9000, 12000... (+3000씩)
 */
export const UPGRADE_BASE_COSTS: Record<TowerType, number> = {
  STABILITY: 400,    // 첫 업그레이드 800 (400 + 400*1)
  GROWTH: 1200,      // 첫 업그레이드 1200 (1200*1)
  AGGRESSIVE: 3000,  // 첫 업그레이드 3000 (3000*1)
};

/** 업그레이드 비용 증가량 (레벨당) */
export const UPGRADE_INCREMENT: Record<TowerType, number> = {
  STABILITY: 400,    // 레벨당 +400
  GROWTH: 1200,      // 레벨당 +1200
  AGGRESSIVE: 3000,  // 레벨당 +3000
};

/** 최대 타워 레벨 */
export const MAX_TOWER_LEVEL = 40;

/**
 * 업그레이드 비용 계산
 * - STABILITY: 400 + 400 * level (800, 1200, 1600...)
 * - GROWTH: 1200 * level (1200, 2400, 3600...)
 * - AGGRESSIVE: 3000 * level (3000, 6000, 9000...)
 */
export function calculateUpgradeCost(towerType: TowerType, currentLevel: number): number {
  const baseCost = UPGRADE_BASE_COSTS[towerType];
  const increment = UPGRADE_INCREMENT[towerType];

  if (towerType === "STABILITY") {
    // 400 + 400 * level = 800, 1200, 1600...
    return baseCost + increment * currentLevel;
  } else {
    // increment * level = 1200, 2400... or 3000, 6000...
    return increment * currentLevel;
  }
}

/**
 * 레벨 1부터 n까지의 업그레이드 비용 테이블 생성
 */
export function getUpgradeCostTable(towerType: TowerType): number[] {
  const costs: number[] = [];
  for (let level = 1; level <= MAX_TOWER_LEVEL; level++) {
    costs.push(calculateUpgradeCost(towerType, level));
  }
  return costs;
}

// ============================================
// 3. 업그레이드 성능 증가 (골드에 비례)
// ============================================

/**
 * 타워 데미지 스케일 팩터 (골드에 비례)
 * - 공식: damage = baseDamage * (1 + totalGoldInvested / scaleFactor)
 * - 골드 투자량에 비례하여 데미지 증가 (선형)
 * - 높은 비용 타워일수록 큰 scaleFactor로 밸런스 유지
 */
export const TOWER_DAMAGE_SCALE_FACTOR: Record<TowerType, number> = {
  STABILITY: 40000,   // 40k 투자 = 2배 데미지 (더 빠른 성장)
  GROWTH: 80000,      // 80k 투자 = 2배 데미지
  AGGRESSIVE: 160000, // 160k 투자 = 2배 데미지
};

/**
 * 레벨별 총 투자 골드 계산
 */
export function calculateTotalGoldInvested(towerType: TowerType, level: number): number {
  if (level <= 1) return 0;

  let total = 0;
  for (let lv = 1; lv < level; lv++) {
    total += calculateUpgradeCost(towerType, lv);
  }
  return total;
}

/**
 * 골드 투자량 기반 데미지 배율 계산
 * - 모든 타워에서 동일한 골드 효율 (골드당 동일 데미지 증가)
 */
export function calculateDamageMultiplier(towerType: TowerType, totalGoldInvested: number): number {
  const scaleFactor = TOWER_DAMAGE_SCALE_FACTOR[towerType];
  return 1 + (totalGoldInvested / scaleFactor);
}

/**
 * 레벨당 공격속도 증가율 (fireRate 감소)
 * - Lv40에서 약 30-50% 빨라짐
 */
export const ATTACK_SPEED_MULTIPLIER_PER_LEVEL: Record<TowerType, number> = {
  STABILITY: 0.985,  // Lv40: 약 55% 속도
  GROWTH: 0.988,     // Lv40: 약 62% 속도
  AGGRESSIVE: 0.990, // Lv40: 약 68% 속도
};

/** 최소 공격 간격 (ms) */
export const MIN_FIRE_RATE: Record<TowerType, number> = {
  STABILITY: 200,
  GROWTH: 250,
  AGGRESSIVE: 350,
};

/**
 * 레벨당 사거리 증가 (40레벨 기준)
 * - Lv40에서 약 40-80 추가 사거리
 */
export const RANGE_INCREASE_PER_LEVEL: Record<TowerType, number> = {
  STABILITY: 2,   // Lv40: +78 사거리
  GROWTH: 1.5,    // Lv40: +58 사거리
  AGGRESSIVE: 1,  // Lv40: +39 사거리
};

/**
 * 레벨에 따른 타워 스탯 계산 (골드에 비례)
 * - 데미지: 총 투자 골드에 비례하여 선형 증가
 * - 공격속도/사거리: 기존 레벨 기반 스케일링 유지
 */
export function calculateTowerStats(
  towerType: TowerType,
  baseStats: { damage: number; fireRate: number; range: number },
  level: number
): { damage: number; fireRate: number; range: number } {
  const speedMul = ATTACK_SPEED_MULTIPLIER_PER_LEVEL[towerType];
  const rangeInc = RANGE_INCREASE_PER_LEVEL[towerType];
  const minFireRate = MIN_FIRE_RATE[towerType];

  // 레벨 1 기준, 레벨 N에서의 배율
  const levelFactor = level - 1;

  // 골드 투자량 기반 데미지 계산
  const totalGold = calculateTotalGoldInvested(towerType, level);
  const damageMultiplier = calculateDamageMultiplier(towerType, totalGold);

  return {
    damage: Math.floor(baseStats.damage * damageMultiplier),
    fireRate: Math.max(minFireRate, Math.floor(baseStats.fireRate * Math.pow(speedMul, levelFactor))),
    range: baseStats.range + rangeInc * levelFactor,
  };
}

/**
 * DPS 계산 (초당 데미지)
 */
export function calculateDPS(damage: number, fireRate: number): number {
  return (damage / fireRate) * 1000;
}

// ============================================
// 4. 적 난이도 스케일링 (웨이브 기반)
// ============================================

/** 웨이브별 HP 증가율 */
export const WAVE_HP_GROWTH = 1.14;  // 웨이브당 14% 증가

/** 웨이브별 스폰 수 증가율 */
export const WAVE_SPAWN_GROWTH = 1.08;  // 웨이브당 8% 증가

/** 웨이브별 속도 증가율 */
export const WAVE_SPEED_GROWTH = 1.02;  // 웨이브당 2% 증가 (완만)

/** 스파이크 웨이브 (난이도 급상승) */
export const SPIKE_WAVES = [5, 9, 13, 17, 21];

/** 스파이크 배율 */
export const SPIKE_MULTIPLIER = {
  hp: 1.12,      // HP 12% 추가
  spawn: 1.10,   // 스폰 10% 추가
};

/**
 * 웨이브에 따른 적 HP 배율 계산
 */
export function calculateEnemyHPScale(wave: number): number {
  const baseScale = Math.pow(WAVE_HP_GROWTH, wave - 1);
  const isSpikeWave = SPIKE_WAVES.includes(wave);
  return baseScale * (isSpikeWave ? SPIKE_MULTIPLIER.hp : 1);
}

/**
 * 웨이브에 따른 스폰 수 배율 계산
 */
export function calculateSpawnScale(wave: number): number {
  const baseScale = Math.pow(WAVE_SPAWN_GROWTH, wave - 1);
  const isSpikeWave = SPIKE_WAVES.includes(wave);
  return baseScale * (isSpikeWave ? SPIKE_MULTIPLIER.spawn : 1);
}

/**
 * 웨이브에 따른 속도 배율 계산
 */
export function calculateSpeedScale(wave: number): number {
  return Math.pow(WAVE_SPEED_GROWTH, wave - 1);
}

// ============================================
// 5. 골드 보상 시스템
// ============================================

/** 기본 처치 보상 (적 타입별) */
export const BASE_KILL_REWARDS: Record<EnemyType, number> = {
  VOLATILITY: 8,     // 변동성: 기본
  BAD_NEWS: 18,      // 악재: 높음
  OPPORTUNITY: 15,   // 기회비용: 중간
  OVERHEAT: 50,      // 보스: 매우 높음
};

/** 웨이브 클리어 기본 보너스 */
export const BASE_WAVE_CLEAR_BONUS = 20;

/** 웨이브당 클리어 보너스 증가 */
export const WAVE_CLEAR_BONUS_PER_WAVE = 8;

/**
 * 웨이브 클리어 보너스 계산
 */
export function calculateWaveClearBonus(wave: number, goldModifier: number): number {
  const baseBonus = BASE_WAVE_CLEAR_BONUS + WAVE_CLEAR_BONUS_PER_WAVE * wave;
  return Math.floor(baseBonus * goldModifier);
}

/** 이자 시스템 (보유 골드의 %) */
export const INTEREST_RATE = 0.03;  // 3%

/** 이자 최대값 */
export const MAX_INTEREST = 30;

/**
 * 웨이브 종료시 이자 계산
 */
export function calculateInterest(currentGold: number): number {
  const interest = Math.floor(currentGold * INTEREST_RATE);
  return Math.min(interest, MAX_INTEREST);
}

// ============================================
// 6. 타워 기본 스탯 (레벨 1 기준)
// ============================================

export interface TowerBaseStats {
  name: string;
  damage: number;
  fireRate: number;  // ms
  range: number;
  maintenance: number;
  description: string;
  weakness: string;
  strongAgainst: EnemyType[];
  weakAgainst: EnemyType[];
}

export const TOWER_BASE_STATS: Record<TowerType, TowerBaseStats> = {
  STABILITY: {
    name: "안정형 자산",
    damage: 15,
    fireRate: 650,
    range: 120,
    maintenance: 6,
    description: "변동성/악재에 강함, 슬로우 효과",
    weakness: "기회비용 적에게 약함",
    strongAgainst: ["VOLATILITY", "BAD_NEWS"],
    weakAgainst: ["OPPORTUNITY"],
  },
  GROWTH: {
    name: "성장형 자산",
    damage: 20,
    fireRate: 750,
    range: 100,
    maintenance: 4,
    description: "균형잡힌 성능, 스택 데미지",
    weakness: "과열 국면에서 효율 저하",
    strongAgainst: ["BAD_NEWS"],
    weakAgainst: ["OVERHEAT"],
  },
  AGGRESSIVE: {
    name: "기회추구 자산",
    damage: 38,
    fireRate: 1100,
    range: 85,
    maintenance: 3,
    description: "크리티컬 + 스플래시, 고위험 고수익",
    weakness: "변동성에 취약, 미스 가능",
    strongAgainst: ["OPPORTUNITY", "OVERHEAT"],
    weakAgainst: ["VOLATILITY"],
  },
};

// ============================================
// 7. 적 기본 스탯
// ============================================

export interface EnemyBaseStats {
  name: string;
  hp: number;
  speed: number;
  radius: number;
  goldSteal: number;
  description: string;
}

export const ENEMY_BASE_STATS: Record<EnemyType, EnemyBaseStats> = {
  VOLATILITY: {
    name: "변동성",
    hp: 25,
    speed: 1.6,
    radius: 10,
    goldSteal: 0,
    description: "빠르고 많이 온다",
  },
  BAD_NEWS: {
    name: "악재",
    hp: 90,
    speed: 0.5,
    radius: 18,
    goldSteal: 0,
    description: "느리지만 단단하다",
  },
  OPPORTUNITY: {
    name: "기회비용",
    hp: 55,
    speed: 1.4,
    radius: 14,
    goldSteal: 35,
    description: "놓치면 손해가 크다",
  },
  OVERHEAT: {
    name: "과열",
    hp: 280,
    speed: 0.42,
    radius: 24,
    goldSteal: 0,
    description: "강력한 보스급 리스크",
  },
};

// ============================================
// 8. 난이도 프리셋
// ============================================

export type DifficultyPreset = "easy" | "normal" | "hard" | "extreme";

export interface DifficultySettings {
  startingGold: number;
  towerCostMultiplier: number;
  upgradeCostMultiplier: number;
  enemyHPMultiplier: number;
  enemySpawnMultiplier: number;
  goldRewardMultiplier: number;
}

export const DIFFICULTY_PRESETS: Record<DifficultyPreset, DifficultySettings> = {
  easy: {
    startingGold: 130,
    towerCostMultiplier: 0.85,
    upgradeCostMultiplier: 0.85,
    enemyHPMultiplier: 0.85,
    enemySpawnMultiplier: 0.90,
    goldRewardMultiplier: 1.20,
  },
  normal: {
    startingGold: 100,
    towerCostMultiplier: 1.0,
    upgradeCostMultiplier: 1.0,
    enemyHPMultiplier: 1.0,
    enemySpawnMultiplier: 1.0,
    goldRewardMultiplier: 1.0,
  },
  hard: {
    startingGold: 85,
    towerCostMultiplier: 1.10,
    upgradeCostMultiplier: 1.15,
    enemyHPMultiplier: 1.15,
    enemySpawnMultiplier: 1.10,
    goldRewardMultiplier: 0.90,
  },
  extreme: {
    startingGold: 70,
    towerCostMultiplier: 1.20,
    upgradeCostMultiplier: 1.30,
    enemyHPMultiplier: 1.30,
    enemySpawnMultiplier: 1.20,
    goldRewardMultiplier: 0.80,
  },
};

// 현재 적용 난이도
let currentDifficulty: DifficultyPreset = "normal";

export function setDifficulty(preset: DifficultyPreset): void {
  currentDifficulty = preset;
}

export function getDifficulty(): DifficultyPreset {
  return currentDifficulty;
}

export function getDifficultySettings(): DifficultySettings {
  return DIFFICULTY_PRESETS[currentDifficulty];
}

// ============================================
// 9. UI 표시용 포맷터
// ============================================

/**
 * 업그레이드 효과 미리보기 텍스트
 */
export function getUpgradePreview(
  towerType: TowerType,
  currentLevel: number,
  currentStats: { damage: number; fireRate: number; range: number }
): {
  cost: number;
  damageIncrease: string;
  dpsIncrease: string;
  newStats: { damage: number; fireRate: number; range: number };
} {
  const cost = calculateUpgradeCost(towerType, currentLevel);
  const newStats = calculateTowerStats(
    towerType,
    TOWER_BASE_STATS[towerType],
    currentLevel + 1
  );

  const currentDPS = calculateDPS(currentStats.damage, currentStats.fireRate);
  const newDPS = calculateDPS(newStats.damage, newStats.fireRate);
  const dpsIncrease = ((newDPS - currentDPS) / currentDPS * 100).toFixed(1);

  const damageIncrease = ((newStats.damage - currentStats.damage) / currentStats.damage * 100).toFixed(1);

  return {
    cost,
    damageIncrease: `+${damageIncrease}%`,
    dpsIncrease: `+${dpsIncrease}%`,
    newStats,
  };
}

/**
 * 골드 포맷 (1000 -> 1k)
 */
export function formatGold(gold: number): string {
  if (gold >= 1000) {
    return `${(gold / 1000).toFixed(1)}k`;
  }
  return gold.toString();
}

// ============================================
// 10. UI용 비용 계산 함수 (외부 노출)
// ============================================

/**
 * 타워 건설 비용 계산 (n번째 타워)
 * UI에서 건설 비용 미리보기용
 */
export function getTowerBuildCostForUI(towerType: TowerType, existingTowerCount: number): number {
  const baseCost = TOWER_BUILD_COSTS[towerType];
  const difficulty = getDifficultySettings();
  const additionalMultiplier = Math.pow(ADDITIONAL_TOWER_COST_MULTIPLIER, existingTowerCount);
  return Math.floor(baseCost * additionalMultiplier * difficulty.towerCostMultiplier);
}

/**
 * 업그레이드 비용 계산 (UI용)
 */
export function getUpgradeCostForUI(towerType: TowerType, currentLevel: number): number {
  const difficulty = getDifficultySettings();
  const baseCost = calculateUpgradeCost(towerType, currentLevel);
  return Math.floor(baseCost * difficulty.upgradeCostMultiplier);
}
