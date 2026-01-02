/**
 * 타워 고유 효과 밸런스 상수
 *
 * 3종 타워(STABILITY, GROWTH, AGGRESSIVE)의 고유 효과 수치 집중 관리
 */

// ============================================
// STABILITY (안정형) - 슬로우 디버프
// ============================================
export const STABILITY_EFFECT = {
  baseSlowPercent: 0.15, // 15% 감속
  baseDuration: 1500, // 1.5초
  slowPerLevel: 0.02, // 레벨당 +2%
  durationPerLevel: 100, // 레벨당 +100ms
  maxSlowPercent: 0.5, // 최대 50%
  minSpeedMultiplier: 0.1, // 최소 속도 (10%)
} as const;

// ============================================
// GROWTH (성장형) - 스택 데미지
// ============================================
export const GROWTH_EFFECT = {
  stacksPerHit: 1, // 적중당 스택
  baseMaxStacks: 30, // 기본 최대 스택
  damagePerStack: 0.01, // 스택당 +1% 데미지
  waveEndRetention: 0.3, // 웨이브 후 30% 유지
  maxStacksPerLevel: 2, // 레벨당 +2 최대스택
} as const;

// ============================================
// AGGRESSIVE (기회추구형) - 크리/스플래시
// ============================================
export const AGGRESSIVE_EFFECT = {
  baseCritChance: 0.2, // 20% 크리 확률
  critMultiplier: 2.5, // 2.5배 크리 데미지
  missChance: 0.05, // 5% 미스 확률
  splashRadius: 40, // 40px 스플래시 범위
  splashDamagePercent: 0.5, // 50% 스플래시 데미지
  critChancePerLevel: 0.01, // 레벨당 +1% 크리 확률
  maxCritChance: 0.5, // 최대 50% 크리 확률
} as const;

// ============================================
// 히트 이펙트 설정
// ============================================
export const HIT_EFFECT_CONFIG = {
  critDuration: 400, // 크리 이펙트 지속시간
  splashDuration: 300, // 스플래시 이펙트 지속시간
  slowDuration: 500, // 슬로우 이펙트 지속시간
  stackDuration: 600, // 스택 이펙트 지속시간
} as const;

// ============================================
// 헬퍼 함수들
// ============================================

/**
 * STABILITY: 레벨에 따른 슬로우 퍼센트 계산
 */
export function getStabilitySlowPercent(level: number): number {
  const slow =
    STABILITY_EFFECT.baseSlowPercent +
    (level - 1) * STABILITY_EFFECT.slowPerLevel;
  return Math.min(slow, STABILITY_EFFECT.maxSlowPercent);
}

/**
 * STABILITY: 레벨에 따른 슬로우 지속시간 계산 (ms)
 */
export function getStabilityDuration(level: number): number {
  return (
    STABILITY_EFFECT.baseDuration +
    (level - 1) * STABILITY_EFFECT.durationPerLevel
  );
}

/**
 * GROWTH: 레벨에 따른 최대 스택 수 계산
 */
export function getGrowthMaxStacks(level: number): number {
  return (
    GROWTH_EFFECT.baseMaxStacks + (level - 1) * GROWTH_EFFECT.maxStacksPerLevel
  );
}

/**
 * GROWTH: 스택에 따른 데미지 배율 계산
 */
export function getGrowthDamageMultiplier(stacks: number): number {
  return 1 + stacks * GROWTH_EFFECT.damagePerStack;
}

/**
 * GROWTH: 웨이브 종료 후 남는 스택 수 계산
 */
export function getGrowthStacksAfterWave(currentStacks: number): number {
  return Math.floor(currentStacks * GROWTH_EFFECT.waveEndRetention);
}

/**
 * AGGRESSIVE: 레벨에 따른 크리 확률 계산
 */
export function getAggressiveCritChance(level: number): number {
  const chance =
    AGGRESSIVE_EFFECT.baseCritChance +
    (level - 1) * AGGRESSIVE_EFFECT.critChancePerLevel;
  return Math.min(chance, AGGRESSIVE_EFFECT.maxCritChance);
}

/**
 * AGGRESSIVE: 크리티컬 데미지 계산
 */
export function getAggressiveCritDamage(baseDamage: number): number {
  return Math.floor(baseDamage * AGGRESSIVE_EFFECT.critMultiplier);
}

/**
 * AGGRESSIVE: 스플래시 데미지 계산
 */
export function getAggressiveSplashDamage(baseDamage: number): number {
  return Math.floor(baseDamage * AGGRESSIVE_EFFECT.splashDamagePercent);
}

/**
 * AGGRESSIVE: 발사 결과 결정 (miss/crit/normal)
 */
export function rollAggressiveAttack(level: number): "miss" | "crit" | "normal" {
  const roll = Math.random();
  if (roll < AGGRESSIVE_EFFECT.missChance) {
    return "miss";
  }
  if (roll < AGGRESSIVE_EFFECT.missChance + getAggressiveCritChance(level)) {
    return "crit";
  }
  return "normal";
}

// ============================================
// UI 표시용 설명 텍스트
// ============================================
export const TOWER_EFFECT_DESCRIPTIONS = {
  STABILITY: {
    short: "🛡️ 적중 시 감속",
    detail: (level: number) =>
      `적중 시 ${Math.round(getStabilitySlowPercent(level) * 100)}% 감속 (${(getStabilityDuration(level) / 1000).toFixed(1)}초)`,
  },
  GROWTH: {
    short: "🌿 적중 시 스택",
    detail: (level: number, stacks: number = 0) =>
      `현재 ${stacks}/${getGrowthMaxStacks(level)} 스택 (+${Math.round(stacks * GROWTH_EFFECT.damagePerStack * 100)}% 데미지)`,
  },
  AGGRESSIVE: {
    short: "🎲 크리티컬 + 스플래시",
    detail: (level: number) =>
      `${Math.round(getAggressiveCritChance(level) * 100)}% 크리 (${AGGRESSIVE_EFFECT.critMultiplier}배) | ${Math.round(AGGRESSIVE_EFFECT.missChance * 100)}% 미스`,
  },
} as const;

// ============================================
// 타입 정의
// ============================================

/** 슬로우 디버프 인터페이스 */
export interface SlowDebuff {
  id: string;
  slowPercent: number;
  expiresAt: number;
  sourceId: string;
}

/** 히트 이펙트 타입 */
export type HitEffectType = "crit" | "splash" | "slow" | "stack" | "miss";

/** 히트 이펙트 인터페이스 */
export interface HitEffect {
  id: string;
  x: number;
  y: number;
  type: HitEffectType;
  createdAt: number;
  duration: number;
  value?: number;
}

// ============================================
// 슬로우 디버프 유틸리티
// ============================================

/**
 * 슬로우 디버프 생성
 */
export function createSlowDebuff(
  slowPercent: number,
  duration: number,
  sourceId: string
): SlowDebuff {
  return {
    id: `slow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    slowPercent,
    expiresAt: performance.now() + duration,
    sourceId,
  };
}

/**
 * 활성 슬로우 디버프 필터링
 */
export function getActiveSlowDebuffs(
  debuffs: SlowDebuff[],
  currentTime: number
): SlowDebuff[] {
  return debuffs.filter((d) => d.expiresAt > currentTime);
}

/**
 * 슬로우 디버프 적용된 속도 계산
 * 여러 슬로우가 있으면 곱연산 (최소 10%)
 */
export function applySlowDebuffs(
  baseSpeed: number,
  debuffs: SlowDebuff[],
  currentTime: number
): number {
  const activeDebuffs = getActiveSlowDebuffs(debuffs, currentTime);
  if (activeDebuffs.length === 0) return baseSpeed;

  let multiplier = 1;
  for (const debuff of activeDebuffs) {
    multiplier *= 1 - debuff.slowPercent;
  }

  return Math.max(
    baseSpeed * STABILITY_EFFECT.minSpeedMultiplier,
    baseSpeed * multiplier
  );
}

// ============================================
// 히트 이펙트 유틸리티
// ============================================

/**
 * 히트 이펙트 생성
 */
export function createHitEffect(
  x: number,
  y: number,
  type: HitEffectType,
  value?: number
): HitEffect {
  const durations: Record<HitEffectType, number> = {
    crit: HIT_EFFECT_CONFIG.critDuration,
    splash: HIT_EFFECT_CONFIG.splashDuration,
    slow: HIT_EFFECT_CONFIG.slowDuration,
    stack: HIT_EFFECT_CONFIG.stackDuration,
    miss: 400,
  };

  return {
    id: `effect-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    x,
    y,
    type,
    createdAt: performance.now(),
    duration: durations[type],
    value,
  };
}
