/**
 * Portfolio Defense - 투자 교훈 게임 상태 관리
 * "모든 리스크를 관리하려다 아무 기회도 잡지 못할 수 있다"
 */

import { create } from "zustand";
import {
  applyDamageModifier,
  applyAttackSpeedModifier,
  applyRangeModifier,
  applyEnemySpeedModifier,
  applyGoldRewardModifier,
  updateGachaSystems,
  // 하위 호환성 스텁 (제거된 시스템)
  applyMaintenanceCostModifier,
  calculateHeroMaintenance,
  updateHeroCombat,
  cleanupHeroesOnGameOver,
  useHeroStore,
  MAINTENANCE_CONFIG,
  type MaintenanceResult,
  type DeployedHero,
  type HeroProjectile,
} from "@/lib/gacha";
import {
  STABILITY_EFFECT,
  GROWTH_EFFECT,
  AGGRESSIVE_EFFECT,
  HIT_EFFECT_CONFIG,
  getStabilitySlowPercent,
  getStabilityDuration,
  getGrowthMaxStacks,
  getGrowthDamageMultiplier,
  getGrowthStacksAfterWave,
  getAggressiveCritChance,
  getAggressiveCritDamage,
  getAggressiveSplashDamage,
  rollAggressiveAttack,
  // 새 밸런스 시스템
  STARTING_GOLD,
  TOWER_BUILD_COSTS,
  ADDITIONAL_TOWER_COST_MULTIPLIER,
  UPGRADE_BASE_COSTS,
  MAX_TOWER_LEVEL,
  calculateUpgradeCost,
  calculateTowerStats,
  TOWER_BASE_STATS,
  ENEMY_BASE_STATS,
  BASE_KILL_REWARDS,
  calculateEnemyHPScale,
  calculateSpawnScale,
  calculateSpeedScale,
  calculateWaveClearBonus,
  calculateInterest,
  SPIKE_WAVES,
  getDifficultySettings,
} from "@/lib/balance";
import { usePlayerHeroStore } from "@/lib/playerHero";

// ============================================
// 타입 정의
// ============================================

export type GamePhase = "idle" | "prep" | "combat" | "gameover";

/** 적(리스크) 타입 - 투자 리스크를 상징 */
export type EnemyType =
  | "VOLATILITY"      // 변동성: 빠르고 많이 옴
  | "BAD_NEWS"        // 악재: 느리지만 강함
  | "OPPORTUNITY"     // 기회비용: 빨리 안 잡으면 골드 도둑
  | "OVERHEAT";       // 과열: 보스급, 특정 타워 필요

/** 타워 타입 - 투자 전략을 상징 */
export type TowerType =
  | "STABILITY"   // 안정형: 방어 중심, 유지비 높음
  | "GROWTH"      // 성장형: 균형, 시간 필요
  | "AGGRESSIVE"; // 기회형: 고위험 고수익

/** 시장 국면 - 웨이브 특성 */
export type MarketPhase =
  | "BULL"        // 상승장: 기회 많음, 골드 보상 높음
  | "SIDEWAYS"    // 횡보장: 평범
  | "BEAR"        // 하락장: 변동성 높음, 보상 낮음
  | "LIQUIDITY"   // 유동성 위축: 유지비 급증
  | "BUBBLE";     // 과열: 보스 등장

export type InvestorType = "안정추구형" | "균형투자형" | "공격투자형" | "현금보유형" | "무계획형";

/** 상점 타입 */
export type ShopType = "SKILL" | "GEAR" | "HERO_CHANGE";

/** 상점 정보 */
export interface Shop {
  id: string;
  type: ShopType;
  x: number;
  y: number;
  radius: number;  // 상호작용 범위
  name: string;
}

// ============================================
// 인터페이스
// ============================================

export interface Waypoint {
  x: number;
  y: number;
}

/** 슬로우 디버프 (STABILITY 타워) */
export interface SlowDebuff {
  id: string;
  slowPercent: number;  // 감속 비율 (0.15 = 15%)
  expiresAt: number;    // 만료 시간 (performance.now() 기준)
  sourceId: string;     // 발사체 ID
}

export interface Enemy {
  id: string;
  type: EnemyType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  currentWaypointIndex: number;
  goldReward: number;
  goldSteal: number; // 기회비용 적: 코어 도달시 골드 도둑
  slowDebuffs: SlowDebuff[]; // STABILITY 슬로우 디버프 목록
}

export interface Tower {
  id: string;
  type: TowerType;
  x: number;
  y: number;
  level: number;
  range: number;
  damage: number;
  fireRate: number;
  lastFired: number;
  weakened: boolean; // 유지비 못 내면 약화
  growthStacks?: number; // GROWTH 타워 누적 스택
}

export interface TowerSlot {
  id: string;
  x: number;
  y: number;
  tower: Tower | null;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  speed: number;
  damage: number;
  towerType: TowerType | "HERO"; // 영웅 발사체 추가
  isCrit?: boolean; // 크리티컬 여부 (AGGRESSIVE 또는 영웅)
  isMiss?: boolean; // 미스 여부 (AGGRESSIVE)
  towerLevel?: number; // 효과 계산용 타워 레벨
  towerId?: string; // GROWTH 스택 추적용 타워 ID
  heroInstanceId?: string; // 영웅 발사체의 경우 영웅 인스턴스 ID
}

/** 히트 이펙트 (시각적 피드백) */
export type HitEffectType = "crit" | "splash" | "slow" | "stack" | "miss";

export interface HitEffect {
  id: string;
  x: number;
  y: number;
  type: HitEffectType;
  createdAt: number;
  duration: number;
  value?: number; // 데미지 또는 스택 표시용
}

/** 웨이브 정보 */
export interface WaveInfo {
  wave: number;
  marketPhase: MarketPhase;
  marketName: string;
  description: string;
  enemyTypes: EnemyType[];
  enemyCount: number;
  goldModifier: number;      // 골드 보상 배율
  maintenanceModifier: number; // 유지비 배율
  warningText: string;       // 경고 메시지
  termExplanation?: string;  // 금융 용어 설명 (선택)
}

/** 타워 설정 */
export interface TowerConfig {
  name: string;
  cost: number;
  maintenance: number;  // 웨이브당 유지비
  range: number;
  damage: number;
  fireRate: number;
  description: string;
  weakness: string;     // 약점 설명
  strongAgainst: EnemyType[];
  weakAgainst: EnemyType[];
  upgradeCost: (level: number) => number;
}

/** 적 설정 */
export interface EnemyConfig {
  name: string;
  hp: number;
  speed: number;
  radius: number;
  goldReward: number;
  goldSteal: number;
  description: string;
}

/** 게임 통계 - 플레이 패턴 분석용 */
export interface GameStats {
  waveReached: number;
  totalDamageDealt: number;
  goldEarned: number;
  goldSpent: number;
  goldLostToMaintenance: number;
  goldStolenByEnemies: number;
  enemiesKilled: number;
  enemiesLeaked: number;
  towersBuilt: Record<TowerType, number>;
  avgGoldHeld: number[];        // 매 웨이브 시작시 보유 골드
  maintenancePaid: number;
  timesWeakened: number;        // 유지비 못 내서 약화된 횟수
  decisionTimes: number[];      // 준비 페이즈에서 결정까지 걸린 시간
  startTime: number;
  endTime: number;
}

// ============================================
// 상수 정의
// ============================================

/** 최대 타워 레벨 - 이제 balance/constants.ts에서 가져옴 */
export { MAX_TOWER_LEVEL } from "@/lib/balance";

/**
 * 타워 건설 비용 계산 (n번째 타워)
 * 파오캐식: 추가 타워일수록 비용 증가
 */
function getTowerBuildCost(towerType: TowerType, existingTowerCount: number): number {
  const baseCost = TOWER_BUILD_COSTS[towerType];
  const difficulty = getDifficultySettings();
  // n번째 타워 건설 시 비용 증가 (1.15^(n-1))
  const additionalMultiplier = Math.pow(ADDITIONAL_TOWER_COST_MULTIPLIER, existingTowerCount);
  return Math.floor(baseCost * additionalMultiplier * difficulty.towerCostMultiplier);
}

/** 타워 설정 - 새 밸런스 시스템 적용 */
export const TOWER_CONFIGS: Record<TowerType, TowerConfig> = {
  STABILITY: {
    name: TOWER_BASE_STATS.STABILITY.name,
    cost: TOWER_BUILD_COSTS.STABILITY,  // 95 (시작골드 100으로 1개만 가능)
    maintenance: TOWER_BASE_STATS.STABILITY.maintenance,
    range: TOWER_BASE_STATS.STABILITY.range,
    damage: TOWER_BASE_STATS.STABILITY.damage,
    fireRate: TOWER_BASE_STATS.STABILITY.fireRate,
    description: TOWER_BASE_STATS.STABILITY.description,
    weakness: TOWER_BASE_STATS.STABILITY.weakness,
    strongAgainst: TOWER_BASE_STATS.STABILITY.strongAgainst,
    weakAgainst: TOWER_BASE_STATS.STABILITY.weakAgainst,
    upgradeCost: (level: number) => calculateUpgradeCost("STABILITY", level),
  },
  GROWTH: {
    name: TOWER_BASE_STATS.GROWTH.name,
    cost: TOWER_BUILD_COSTS.GROWTH,  // 120
    maintenance: TOWER_BASE_STATS.GROWTH.maintenance,
    range: TOWER_BASE_STATS.GROWTH.range,
    damage: TOWER_BASE_STATS.GROWTH.damage,
    fireRate: TOWER_BASE_STATS.GROWTH.fireRate,
    description: TOWER_BASE_STATS.GROWTH.description,
    weakness: TOWER_BASE_STATS.GROWTH.weakness,
    strongAgainst: TOWER_BASE_STATS.GROWTH.strongAgainst,
    weakAgainst: TOWER_BASE_STATS.GROWTH.weakAgainst,
    upgradeCost: (level: number) => calculateUpgradeCost("GROWTH", level),
  },
  AGGRESSIVE: {
    name: TOWER_BASE_STATS.AGGRESSIVE.name,
    cost: TOWER_BUILD_COSTS.AGGRESSIVE,  // 150
    maintenance: TOWER_BASE_STATS.AGGRESSIVE.maintenance,
    range: TOWER_BASE_STATS.AGGRESSIVE.range,
    damage: TOWER_BASE_STATS.AGGRESSIVE.damage,
    fireRate: TOWER_BASE_STATS.AGGRESSIVE.fireRate,
    description: TOWER_BASE_STATS.AGGRESSIVE.description,
    weakness: TOWER_BASE_STATS.AGGRESSIVE.weakness,
    strongAgainst: TOWER_BASE_STATS.AGGRESSIVE.strongAgainst,
    weakAgainst: TOWER_BASE_STATS.AGGRESSIVE.weakAgainst,
    upgradeCost: (level: number) => calculateUpgradeCost("AGGRESSIVE", level),
  },
};

/** 적 설정 - 새 밸런스 시스템 적용 */
export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  VOLATILITY: {
    name: ENEMY_BASE_STATS.VOLATILITY.name,
    hp: ENEMY_BASE_STATS.VOLATILITY.hp,
    speed: ENEMY_BASE_STATS.VOLATILITY.speed,
    radius: ENEMY_BASE_STATS.VOLATILITY.radius,
    goldReward: BASE_KILL_REWARDS.VOLATILITY,
    goldSteal: ENEMY_BASE_STATS.VOLATILITY.goldSteal,
    description: ENEMY_BASE_STATS.VOLATILITY.description,
  },
  BAD_NEWS: {
    name: ENEMY_BASE_STATS.BAD_NEWS.name,
    hp: ENEMY_BASE_STATS.BAD_NEWS.hp,
    speed: ENEMY_BASE_STATS.BAD_NEWS.speed,
    radius: ENEMY_BASE_STATS.BAD_NEWS.radius,
    goldReward: BASE_KILL_REWARDS.BAD_NEWS,
    goldSteal: ENEMY_BASE_STATS.BAD_NEWS.goldSteal,
    description: ENEMY_BASE_STATS.BAD_NEWS.description,
  },
  OPPORTUNITY: {
    name: ENEMY_BASE_STATS.OPPORTUNITY.name,
    hp: ENEMY_BASE_STATS.OPPORTUNITY.hp,
    speed: ENEMY_BASE_STATS.OPPORTUNITY.speed,
    radius: ENEMY_BASE_STATS.OPPORTUNITY.radius,
    goldReward: BASE_KILL_REWARDS.OPPORTUNITY,
    goldSteal: ENEMY_BASE_STATS.OPPORTUNITY.goldSteal,
    description: ENEMY_BASE_STATS.OPPORTUNITY.description,
  },
  OVERHEAT: {
    name: ENEMY_BASE_STATS.OVERHEAT.name,
    hp: ENEMY_BASE_STATS.OVERHEAT.hp,
    speed: ENEMY_BASE_STATS.OVERHEAT.speed,
    radius: ENEMY_BASE_STATS.OVERHEAT.radius,
    goldReward: BASE_KILL_REWARDS.OVERHEAT,
    goldSteal: ENEMY_BASE_STATS.OVERHEAT.goldSteal,
    description: ENEMY_BASE_STATS.OVERHEAT.description,
  },
};

export const ENEMY_COLORS: Record<EnemyType, string> = {
  VOLATILITY: "#EF4444",  // 빨강
  BAD_NEWS: "#6B7280",    // 회색
  OPPORTUNITY: "#F59E0B", // 주황/금색
  OVERHEAT: "#8B5CF6",    // 보라
};

export const TOWER_COLORS: Record<TowerType | "HERO", string> = {
  STABILITY: "#3B82F6",   // 파랑 (안정)
  GROWTH: "#10B981",      // 초록 (성장)
  AGGRESSIVE: "#F97316",  // 주황 (공격)
  HERO: "#A855F7",        // 보라 (영웅)
};

/** 시장 국면 설정 */
export const MARKET_PHASES: Record<MarketPhase, { name: string; color: string }> = {
  BULL: { name: "상승장", color: "#10B981" },
  SIDEWAYS: { name: "횡보장", color: "#6B7280" },
  BEAR: { name: "하락장", color: "#EF4444" },
  LIQUIDITY: { name: "유동성 위축", color: "#F59E0B" },
  BUBBLE: { name: "과열 국면", color: "#8B5CF6" },
};

/** 웨이브 시나리오 - RPG 스타일: 점진적 난이도 상승 */
const WAVE_SCENARIOS: WaveInfo[] = [
  {
    wave: 1,
    marketPhase: "SIDEWAYS",
    marketName: "시장 입문",
    description: "첫 투자의 시작입니다.",
    enemyTypes: ["VOLATILITY"],
    enemyCount: 4,             // 5 → 4 (더 쉽게)
    goldModifier: 1.2,         // 1.0 → 1.2 (보상 증가)
    maintenanceModifier: 1.0,
    warningText: "기본적인 리스크에 대비하세요.",
    termExplanation: "횡보장: 주가가 큰 방향 없이 일정 범위 내에서 오르내리는 시장 상황",
  },
  {
    wave: 2,
    marketPhase: "BULL",
    marketName: "상승장 진입",
    description: "기회가 많습니다! 골드를 모으세요.",
    enemyTypes: ["VOLATILITY", "VOLATILITY"],
    enemyCount: 6,             // 7 → 6
    goldModifier: 1.5,         // 1.3 → 1.5 (더 많은 보상)
    maintenanceModifier: 1.0,
    warningText: "변동성을 관리하며 자산을 늘리세요!",
    termExplanation: "상승장(Bull Market): 주가가 지속적으로 상승하는 시장. 골드 수입이 많은 좋은 시기",
  },
  {
    wave: 3,
    marketPhase: "BULL",
    marketName: "강세장",
    description: "기회비용 적이 등장합니다!",
    enemyTypes: ["OPPORTUNITY", "VOLATILITY"],
    enemyCount: 7,             // 10 → 7
    goldModifier: 1.3,         // 0.8 → 1.3
    maintenanceModifier: 1.0,
    warningText: "기회비용 적은 빨리 처치해야 합니다!",
    termExplanation: "기회비용: 다른 선택을 포기함으로써 발생하는 비용. 황금색 적을 놓치면 골드를 빼앗김",
  },
  {
    wave: 4,
    marketPhase: "BEAR",
    marketName: "조정 국면",
    description: "변동성이 증가합니다.",
    enemyTypes: ["VOLATILITY", "VOLATILITY", "BAD_NEWS"],
    enemyCount: 9,             // 12 → 9
    goldModifier: 1.0,         // 0.7 → 1.0
    maintenanceModifier: 1.0,
    warningText: "안정형 자산이 변동성에 효과적입니다.",
    termExplanation: "조정(Correction): 상승 후 10~20% 하락하는 현상. 건강한 시장에서도 발생",
  },
  {
    wave: 5,
    marketPhase: "BUBBLE",
    marketName: "첫 번째 시련",
    description: "과열 보스가 등장합니다!",
    enemyTypes: ["OVERHEAT", "VOLATILITY", "VOLATILITY"],
    enemyCount: 8,             // 10 → 8
    goldModifier: 1.4,         // 1.3 → 1.4
    maintenanceModifier: 1.0,
    warningText: "⚔️ 보스 출현! 기회추구형 자산이 효과적입니다.",
    termExplanation: "버블(Bubble): 자산 가격이 과도하게 부풀려진 상태. 보스 처치 시 큰 보상!",
  },
  {
    wave: 6,
    marketPhase: "BEAR",
    marketName: "하락장 진입",
    description: "본격적인 도전이 시작됩니다.",
    enemyTypes: ["VOLATILITY", "BAD_NEWS", "OPPORTUNITY"],
    enemyCount: 12,            // 22 → 12 (대폭 완화!)
    goldModifier: 0.9,         // 0.5 → 0.9
    maintenanceModifier: 1.3,  // 1.8 → 1.3
    warningText: "여러 유형의 리스크가 동시에 옵니다!",
    termExplanation: "하락장(Bear Market): 주가가 하락하는 시장. 다양한 전략이 필요",
  },
  {
    wave: 7,
    marketPhase: "LIQUIDITY",
    marketName: "유지비 시작",
    description: "유지비가 적용됩니다!",
    enemyTypes: ["BAD_NEWS", "OPPORTUNITY", "VOLATILITY"],
    enemyCount: 14,            // 유지
    goldModifier: 0.8,         // 0.4 → 0.8
    maintenanceModifier: 1.5,  // 2.5 → 1.5 (완화!)
    warningText: "💰 유지비 시작! 현금 관리가 중요합니다.",
    termExplanation: "유지비: 자산을 유지하는 데 드는 비용. 현금 흐름 관리가 핵심",
  },
  {
    wave: 8,
    marketPhase: "BUBBLE",
    marketName: "두 번째 시련",
    description: "보스 2마리가 등장합니다!",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "VOLATILITY"],
    enemyCount: 10,           // 12 → 10 (보스전 완화)
    goldModifier: 1.2,        // 1.0 → 1.2 (보상 증가)
    maintenanceModifier: 1.5, // 1.6 → 1.5
    warningText: "⚔️ 보스 2마리! 준비되셨나요?",
    termExplanation: "버블 국면: 과열된 시장에서 큰 보상을 얻을 수 있지만 위험도 높음",
  },
  {
    wave: 9,
    marketPhase: "BEAR",
    marketName: "급락장",
    description: "변동성이 폭증합니다.",
    enemyTypes: ["VOLATILITY", "VOLATILITY", "BAD_NEWS"],
    enemyCount: 14,           // 18 → 14 (완화)
    goldModifier: 0.8,        // 0.7 → 0.8 (보상 완화)
    maintenanceModifier: 1.6, // 1.8 → 1.6
    warningText: "급락장! 모든 자산을 점검하세요.",
    termExplanation: "급락장: 주가가 급격히 하락하는 시장. 안정형 자산이 빛을 발함",
  },
  {
    wave: 10,
    marketPhase: "LIQUIDITY",
    marketName: "유동성 위기",
    description: "유지비가 증가합니다!",
    enemyTypes: ["BAD_NEWS", "OPPORTUNITY", "OVERHEAT"],
    enemyCount: 12,           // 15 → 12 (완화)
    goldModifier: 0.7,        // 0.6 → 0.7 (보상 완화)
    maintenanceModifier: 1.8, // 2.0 → 1.8
    warningText: "💰 유지비 적용! 현금 관리 필수.",
    termExplanation: "유동성 위기: 현금이 부족해지는 상황. 불필요한 자산 정리 고려",
  },
  {
    wave: 11,
    marketPhase: "BUBBLE",
    marketName: "세 번째 시련",
    description: "보스 3마리의 도전!",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "OVERHEAT", "VOLATILITY"],
    enemyCount: 16,           // 24 → 16
    goldModifier: 0.9,        // 1.0 → 0.9
    maintenanceModifier: 2.0, // 유지
    warningText: "⚔️ 보스 3마리! 최강의 시험입니다.",
    termExplanation: "하이퍼 버블: 극단적으로 과열된 시장. 보스들의 향연",
  },
  {
    wave: 12,
    marketPhase: "BEAR",
    marketName: "장기 하락",
    description: "끈기가 필요합니다.",
    enemyTypes: ["BAD_NEWS", "BAD_NEWS", "VOLATILITY", "OPPORTUNITY"],
    enemyCount: 22,           // 35 → 22
    goldModifier: 0.6,        // 0.4 → 0.6
    maintenanceModifier: 2.2, // 2.5 → 2.2
    warningText: "긴 터널입니다. 버틸 수 있나요?",
    termExplanation: "장기 침체: 경제 성장이 정체되는 현상. 악재가 연속으로 등장",
  },
  {
    wave: 13,
    marketPhase: "LIQUIDITY",
    marketName: "신용 경색",
    description: "유지비가 급증합니다!",
    enemyTypes: ["OVERHEAT", "BAD_NEWS", "OPPORTUNITY"],
    enemyCount: 18,           // 28 → 18
    goldModifier: 0.5,        // 0.3 → 0.5
    maintenanceModifier: 2.5, // 3.5 → 2.5
    warningText: "💰 유지비 2.5배! 포트폴리오 점검 필수.",
    termExplanation: "신용 경색: 금융기관들이 대출을 꺼리는 상황",
  },
  {
    wave: 14,
    marketPhase: "BUBBLE",
    marketName: "최후의 버블",
    description: "극단적인 시장 상황입니다.",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "OPPORTUNITY", "VOLATILITY"],
    enemyCount: 20,           // 22 → 20
    goldModifier: 0.6,        // 0.5 → 0.6
    maintenanceModifier: 2.5, // 유지
    warningText: "⚔️ 보스 2마리 + 다양한 리스크!",
    termExplanation: "닷컴버블, 밈주식 광풍 같은 역사적 버블 순간",
  },
  {
    wave: 15,
    marketPhase: "BEAR",
    marketName: "🏆 최종 보스",
    description: "축하합니다! 마지막 도전입니다.",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "BAD_NEWS", "VOLATILITY", "OPPORTUNITY"],
    enemyCount: 25,           // 40 → 25
    goldModifier: 0.5,        // 0.2 → 0.5
    maintenanceModifier: 2.5, // 3.0 → 2.5
    warningText: "🏆 최종 웨이브! 전설이 되어보세요!",
    termExplanation: "블랙 스완: 예측 불가능한 극단적 사건. 여기까지 온 당신은 진정한 투자자!",
  },
];

// 웨이브 15 이후 무한 모드
const getWaveInfo = (wave: number): WaveInfo => {
  if (wave <= WAVE_SCENARIOS.length) {
    return WAVE_SCENARIOS[wave - 1];
  }
  // 15웨이브 이후: 극한 난이도
  const baseWave = WAVE_SCENARIOS[WAVE_SCENARIOS.length - 1];
  const extraDifficulty = wave - WAVE_SCENARIOS.length;

  // 시장 국면 순환
  const phases: MarketPhase[] = ["BEAR", "LIQUIDITY", "BUBBLE"];
  const phaseIndex = extraDifficulty % phases.length;

  return {
    ...baseWave,
    wave,
    marketPhase: phases[phaseIndex],
    marketName: `극한 시장 Lv.${extraDifficulty}`,
    description: "한계를 초월한 시장입니다.",
    enemyCount: baseWave.enemyCount + extraDifficulty * 5,  // 더 급격한 증가
    goldModifier: Math.max(0.1, 0.2 - extraDifficulty * 0.02),  // 골드 보상 급감
    maintenanceModifier: Math.min(5.0, baseWave.maintenanceModifier + extraDifficulty * 0.3),  // 최대 5배
    warningText: `극한 난이도 ${extraDifficulty}단계! 전설이 되어보세요.`,
  };
};

// ============================================
// 맵 설정
// ============================================

const createWaypoints = (width: number, height: number): Waypoint[] => {
  return [
    { x: -30, y: height * 0.2 },
    { x: width * 0.15, y: height * 0.2 },
    { x: width * 0.15, y: height * 0.55 },
    { x: width * 0.45, y: height * 0.55 },
    { x: width * 0.45, y: height * 0.25 },
    { x: width * 0.7, y: height * 0.25 },
    { x: width * 0.7, y: height * 0.65 },
    { x: width * 0.88, y: height * 0.65 },
  ];
};

const createTowerSlots = (width: number, height: number): TowerSlot[] => {
  return [
    { id: "slot-1", x: width * 0.07, y: height * 0.38, tower: null },
    { id: "slot-2", x: width * 0.25, y: height * 0.38, tower: null },
    { id: "slot-3", x: width * 0.30, y: height * 0.70, tower: null },
    { id: "slot-4", x: width * 0.55, y: height * 0.40, tower: null },
    { id: "slot-5", x: width * 0.55, y: height * 0.70, tower: null },
    { id: "slot-6", x: width * 0.78, y: height * 0.45, tower: null },
  ];
};

/**
 * 상점 생성 - ㄷ자 경로의 양쪽에 위치
 * - 영웅 교체 상점: 시작 위치 근처
 * - 장비 상점: ㄷ자 오른쪽 (wp[4] 근처)
 */
const createShops = (width: number, height: number): Shop[] => {
  return [
    {
      id: "shop-hero",
      type: "HERO_CHANGE",
      x: width * 0.08,
      y: height * 0.55,
      radius: 60,
      name: "영웅 교체",
    },
    {
      id: "shop-gear",
      type: "GEAR",
      x: width * 0.52,
      y: height * 0.18,
      radius: 60,
      name: "장비 상점",
    },
    {
      id: "shop-skill",
      type: "SKILL",
      x: width * 0.92,
      y: height * 0.55,
      radius: 60,
      name: "스킬 강화",
    },
  ];
};

// ============================================
// 초기 통계
// ============================================

const createInitialStats = (): GameStats => ({
  waveReached: 0,
  totalDamageDealt: 0,
  goldEarned: 0,
  goldSpent: 0,
  goldLostToMaintenance: 0,
  goldStolenByEnemies: 0,
  enemiesKilled: 0,
  enemiesLeaked: 0,
  towersBuilt: { STABILITY: 0, GROWTH: 0, AGGRESSIVE: 0 },
  avgGoldHeld: [],
  maintenancePaid: 0,
  timesWeakened: 0,
  decisionTimes: [],
  startTime: 0,
  endTime: 0,
});

// ============================================
// 게임 스토어
// ============================================

interface GameState {
  phase: GamePhase;
  wave: number;
  coreHp: number;
  maxCoreHp: number;
  gold: number;

  selectedSlotId: string | null;
  selectedTowerId: string | null;

  enemies: Enemy[];
  towerSlots: TowerSlot[];
  projectiles: Projectile[];
  hitEffects: HitEffect[]; // 히트 이펙트 목록
  waypoints: Waypoint[];

  enemiesToSpawn: number;
  nextSpawnTime: number;
  currentWaveInfo: WaveInfo | null;
  nextWaveInfo: WaveInfo | null;

  // 준비 페이즈 타이머
  prepTimeLeft: number;
  prepStartTime: number;

  // 유지비 기록 (11웨이브 이후)
  maintenanceHistory: MaintenanceResult[];

  // 상점 시스템
  shops: Shop[];
  nearbyShop: Shop | null;    // 영웅이 근처에 있는 상점
  openShop: ShopType | null;  // 현재 열린 상점 모달
  isPaused: boolean;          // 게임 일시정지 상태

  canvasWidth: number;
  canvasHeight: number;
  coreX: number;
  coreY: number;
  coreRadius: number;

  stats: GameStats;
  investorType: InvestorType | null;

  // 게임 제어
  initGame: () => void;
  startWave: () => void;
  endGame: () => void;
  resetGame: () => void;

  // 선택
  selectSlot: (slotId: string | null) => void;
  selectTower: (towerId: string | null) => void;

  // 건설/업그레이드
  buildTower: (slotId: string, towerType: TowerType) => boolean;
  upgradeTower: (towerId: string) => boolean;
  sellTower: (towerId: string) => void;

  // 게임 로직
  updateGame: (deltaTime: number, currentTime: number) => void;
  updatePrepTimer: (deltaTime: number) => void;
  spawnEnemy: () => void;
  damageCore: (enemy: Enemy) => void;
  damageEnemy: (enemyId: string, damage: number, towerType: TowerType | "HERO", projectile?: Projectile) => void;
  payMaintenance: () => void;
  addHitEffect: (effect: Omit<HitEffect, "id" | "createdAt">) => void;

  // 상점 시스템
  setNearbyShop: (shop: Shop | null) => void;
  openShopModal: (type: ShopType) => void;
  closeShopModal: () => void;
  togglePause: () => void;

  // 캔버스
  setCanvasSize: (width: number, height: number) => void;

  // 분석
  analyzeInvestorType: () => InvestorType;
  getTotalMaintenance: () => number;

  // 가챠 시스템 연동
  setGold: (gold: number) => void;
  setCoreHp: (hp: number) => void;
}

export const useGameStore = create<GameState>((set, get) => {
  return {
  phase: "idle",
  wave: 0,
  coreHp: 20,
  maxCoreHp: 20,
  gold: STARTING_GOLD,  // 100 (타워 1개만 가능 - 파오캐식 타이트 경제)

  selectedSlotId: null,
  selectedTowerId: null,

  enemies: [],
  towerSlots: [],
  projectiles: [],
  hitEffects: [],
  waypoints: [],

  enemiesToSpawn: 0,
  nextSpawnTime: 0,
  currentWaveInfo: null,
  nextWaveInfo: null,

  prepTimeLeft: 0,
  prepStartTime: 0,

  maintenanceHistory: [],

  // 상점 시스템
  shops: [],
  nearbyShop: null,
  openShop: null,
  isPaused: false,

  canvasWidth: 800,
  canvasHeight: 600,
  coreX: 680,
  coreY: 300,
  coreRadius: 30,

  stats: createInitialStats(),
  investorType: null,

  // ============================================
  // 게임 제어
  // ============================================

  initGame: () => {
    const { canvasWidth, canvasHeight } = get();
    const waypoints = createWaypoints(canvasWidth, canvasHeight);
    const lastWp = waypoints[waypoints.length - 1];

    set({
      phase: "prep",
      wave: 0,
      coreHp: 20,
      maxCoreHp: 20,
      gold: STARTING_GOLD,  // 100 (파오캐식 타이트 경제)
      selectedSlotId: null,
      selectedTowerId: null,
      enemies: [],
      towerSlots: createTowerSlots(canvasWidth, canvasHeight),
      projectiles: [],
      hitEffects: [],
      waypoints,
      enemiesToSpawn: 0,
      nextSpawnTime: 0,
      currentWaveInfo: null,
      nextWaveInfo: getWaveInfo(1),
      prepTimeLeft: 18,        // 25 → 18 (빠른 페이스)
      prepStartTime: performance.now(),
      maintenanceHistory: [],
      // 상점 시스템 초기화
      shops: createShops(canvasWidth, canvasHeight),
      nearbyShop: null,
      openShop: null,
      isPaused: false,
      coreX: lastWp.x,
      coreY: lastWp.y,
      stats: { ...createInitialStats(), startTime: Date.now(), avgGoldHeld: [STARTING_GOLD] },
      investorType: null,
    });
  },

  startWave: () => {
    const { phase, wave, gold, prepStartTime, stats } = get();
    if (phase !== "prep") return;

    const newWave = wave + 1;
    const waveInfo = getWaveInfo(newWave);
    const nextWaveInfo = getWaveInfo(newWave + 1);

    // 유지비 징수
    get().payMaintenance();

    // 결정 시간 기록
    const decisionTime = (performance.now() - prepStartTime) / 1000;

    // 현재 골드 기록
    const currentGold = get().gold;

    // 새 밸런스: 스폰 수 계산
    const difficulty = getDifficultySettings();
    const spawnScale = calculateSpawnScale(newWave);
    const enemyCount = Math.round(waveInfo.enemyCount * spawnScale * difficulty.enemySpawnMultiplier);

    set({
      phase: "combat",
      wave: newWave,
      currentWaveInfo: waveInfo,
      nextWaveInfo: nextWaveInfo,
      enemiesToSpawn: enemyCount,
      nextSpawnTime: performance.now() + 800,
      selectedSlotId: null,
      selectedTowerId: null,
      stats: {
        ...get().stats,
        avgGoldHeld: [...stats.avgGoldHeld, currentGold],
        decisionTimes: [...stats.decisionTimes, decisionTime],
      },
    });
  },

  payMaintenance: () => {
    const { towerSlots, gold, coreHp, wave, stats, maintenanceHistory } = get();
    const nextWaveInfo = get().nextWaveInfo;
    if (!nextWaveInfo) return;

    const nextWave = wave + 1;

    // 11웨이브 미만이면 유지비 없음
    if (nextWave < MAINTENANCE_CONFIG.startWave) {
      return;
    }

    // 덱 기반 유지비 계산
    const deck = useHeroStore.getState().deck;
    const towerCount = towerSlots.filter(s => s.tower !== null).length;
    const maintenanceCalc = calculateHeroMaintenance(
      deck,
      towerCount,
      nextWaveInfo.maintenanceModifier
    );

    const finalCost = maintenanceCalc.finalCost;

    // 유지비 지불 가능 여부
    if (gold >= finalCost) {
      // 정상 지불
      const record: MaintenanceResult = {
        ...maintenanceCalc,
        paid: finalCost,
        unpaid: 0,
        hpDamage: 0,
        waveNumber: nextWave,
        timestamp: Date.now(),
      };

      set({
        gold: gold - finalCost,
        towerSlots: towerSlots.map(slot => ({
          ...slot,
          tower: slot.tower ? { ...slot.tower, weakened: false } : null,
        })),
        maintenanceHistory: [record, ...maintenanceHistory].slice(0, 10),
        stats: {
          ...stats,
          maintenancePaid: stats.maintenancePaid + finalCost,
          goldLostToMaintenance: stats.goldLostToMaintenance + finalCost,
        },
      });
    } else {
      // 유지비 부족 - 골드 전액 소진 + HP 패널티!
      const paid = gold;
      const unpaid = finalCost - gold;
      const hpDamage = Math.max(1, Math.ceil(unpaid / 10));
      const newCoreHp = Math.max(0, coreHp - hpDamage);

      const record: MaintenanceResult = {
        ...maintenanceCalc,
        paid,
        unpaid,
        hpDamage,
        waveNumber: nextWave,
        timestamp: Date.now(),
      };

      set({
        gold: 0,
        coreHp: newCoreHp,
        towerSlots: towerSlots.map(slot => ({
          ...slot,
          tower: slot.tower ? { ...slot.tower, weakened: true } : null,
        })),
        maintenanceHistory: [record, ...maintenanceHistory].slice(0, 10),
        stats: {
          ...stats,
          maintenancePaid: stats.maintenancePaid + paid,
          goldLostToMaintenance: stats.goldLostToMaintenance + paid,
          timesWeakened: stats.timesWeakened + 1,
        },
      });

      // HP 0이면 게임오버
      if (newCoreHp <= 0) {
        get().endGame();
      }
    }
  },

  getTotalMaintenance: () => {
    const { towerSlots, nextWaveInfo, wave } = get();
    if (!nextWaveInfo) return 0;

    const nextWave = wave + 1;

    // 11웨이브 미만이면 유지비 0
    if (nextWave < MAINTENANCE_CONFIG.startWave) {
      return 0;
    }

    // 덱 기반 유지비 계산
    const deck = useHeroStore.getState().deck;
    const towerCount = towerSlots.filter(s => s.tower !== null).length;
    const maintenanceCalc = calculateHeroMaintenance(
      deck,
      towerCount,
      nextWaveInfo.maintenanceModifier
    );

    return maintenanceCalc.finalCost;
  },

  // 가챠 시스템 연동
  setGold: (gold: number) => {
    set({ gold: Math.max(0, gold) });
  },

  setCoreHp: (hp: number) => {
    const { maxCoreHp } = get();
    set({ coreHp: Math.max(0, Math.min(hp, maxCoreHp)) });
  },

  endGame: () => {
    const state = get();
    const investorType = state.analyzeInvestorType();

    // 배치된 영웅 모두 회수
    cleanupHeroesOnGameOver();

    set({
      phase: "gameover",
      investorType,
      stats: {
        ...state.stats,
        endTime: Date.now(),
        waveReached: state.wave,
      },
    });
  },

  resetGame: () => {
    set({
      phase: "idle",
      wave: 0,
      coreHp: 20,
      gold: STARTING_GOLD,  // 100 (파오캐식)
      selectedSlotId: null,
      selectedTowerId: null,
      enemies: [],
      towerSlots: [],
      projectiles: [],
      hitEffects: [],
      waypoints: [],
      enemiesToSpawn: 0,
      currentWaveInfo: null,
      nextWaveInfo: null,
      prepTimeLeft: 0,
      maintenanceHistory: [],
      // 상점 시스템 리셋
      shops: [],
      nearbyShop: null,
      openShop: null,
      isPaused: false,
      stats: createInitialStats(),
      investorType: null,
    });
  },

  // ============================================
  // 선택
  // ============================================

  selectSlot: (slotId) => {
    set({ selectedSlotId: slotId, selectedTowerId: null });
  },

  selectTower: (towerId) => {
    set({ selectedTowerId: towerId, selectedSlotId: null });
  },

  // ============================================
  // 건설/업그레이드
  // ============================================

  buildTower: (slotId, towerType) => {
    const { gold, towerSlots, stats, phase } = get();
    if (phase !== "prep" && phase !== "combat") return false;  // 전투 중에도 건설 가능

    // 현재 보유 타워 수
    const existingTowerCount = towerSlots.filter(s => s.tower !== null).length;

    // 추가 타워일수록 비용 증가 (파오캐식)
    const buildCost = getTowerBuildCost(towerType, existingTowerCount);
    if (gold < buildCost) return false;

    const slot = towerSlots.find(s => s.id === slotId);
    if (!slot || slot.tower) return false;

    const baseStats = TOWER_BASE_STATS[towerType];
    const newTower: Tower = {
      id: `tower-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: towerType,
      x: slot.x,
      y: slot.y,
      level: 1,
      range: baseStats.range,
      damage: baseStats.damage,
      fireRate: baseStats.fireRate,
      lastFired: 0,
      weakened: false,
      growthStacks: towerType === "GROWTH" ? 0 : undefined,
    };

    const newTowersBuilt = { ...stats.towersBuilt };
    newTowersBuilt[towerType] = (newTowersBuilt[towerType] || 0) + 1;

    set({
      gold: gold - buildCost,
      towerSlots: towerSlots.map(s =>
        s.id === slotId ? { ...s, tower: newTower } : s
      ),
      selectedSlotId: null,
      selectedTowerId: newTower.id,
      stats: {
        ...stats,
        goldSpent: stats.goldSpent + buildCost,
        towersBuilt: newTowersBuilt,
      },
    });

    return true;
  },

  upgradeTower: (towerId) => {
    const { gold, towerSlots, stats, phase } = get();
    if (phase !== "prep" && phase !== "combat") return false;

    const slot = towerSlots.find(s => s.tower?.id === towerId);
    if (!slot || !slot.tower) return false;

    const tower = slot.tower;

    // 최대 레벨 체크 (MAX_TOWER_LEVEL = 12)
    if (tower.level >= MAX_TOWER_LEVEL) return false;

    // 업그레이드 비용 계산 (파오캐식 급격한 증가)
    const difficulty = getDifficultySettings();
    const baseCost = calculateUpgradeCost(tower.type, tower.level);
    const cost = Math.floor(baseCost * difficulty.upgradeCostMultiplier);

    if (gold < cost) return false;

    // 새 밸런스 시스템: 레벨에 따른 스탯 계산
    const newStats = calculateTowerStats(
      tower.type,
      TOWER_BASE_STATS[tower.type],
      tower.level + 1
    );

    const upgradedTower: Tower = {
      ...tower,
      level: tower.level + 1,
      damage: newStats.damage,
      range: newStats.range,
      fireRate: newStats.fireRate,
    };

    set({
      gold: gold - cost,
      towerSlots: towerSlots.map(s =>
        s.tower?.id === towerId ? { ...s, tower: upgradedTower } : s
      ),
      stats: {
        ...stats,
        goldSpent: stats.goldSpent + cost,
      },
    });

    return true;
  },

  sellTower: (towerId) => {
    const { towerSlots, phase } = get();
    if (phase !== "prep" && phase !== "combat") return;  // 전투 중에도 판매 가능

    const slot = towerSlots.find(s => s.tower?.id === towerId);
    if (!slot || !slot.tower) return;

    const tower = slot.tower;
    const config = TOWER_CONFIGS[tower.type];
    const sellValue = Math.floor(config.cost * 0.4 * tower.level); // 40% 환불

    set({
      gold: get().gold + sellValue,
      towerSlots: towerSlots.map(s =>
        s.tower?.id === towerId ? { ...s, tower: null } : s
      ),
      selectedTowerId: null,
    });
  },

  // ============================================
  // 준비 페이즈 타이머
  // ============================================

  updatePrepTimer: (deltaTime) => {
    const { phase, prepTimeLeft, isPaused } = get();
    if (phase !== "prep") return;

    // 일시정지 상태에서는 타이머 멈춤
    if (isPaused) return;

    const newTime = prepTimeLeft - deltaTime / 1000;
    if (newTime <= 0) {
      // 시간 초과 - 강제 웨이브 시작
      get().startWave();
    } else {
      set({ prepTimeLeft: newTime });
    }
  },

  // ============================================
  // 게임 업데이트
  // ============================================

  updateGame: (deltaTime, currentTime) => {
    const state = get();
    if (state.phase !== "combat") return;

    // 일시정지 상태에서는 게임 로직 업데이트 안 함
    if (state.isPaused) return;

    // 가챠 시스템 업데이트 (쿨다운, 임시 버프 등)
    updateGachaSystems(deltaTime);

    // 1. 적 스폰
    if (state.enemiesToSpawn > 0 && currentTime >= state.nextSpawnTime) {
      state.spawnEnemy();
      set({ nextSpawnTime: currentTime + 800 + Math.random() * 400 });
    }

    // 2. 적 이동 (속도 모디파이어 + 슬로우 디버프 적용)
    const { enemies, waypoints, currentWaveInfo } = get();
    const updatedEnemies: Enemy[] = [];

    for (const enemy of enemies) {
      const targetWp = waypoints[enemy.currentWaypointIndex];
      if (!targetWp) {
        // 코어 도달
        get().damageCore(enemy);
        continue;
      }

      const dx = targetWp.x - enemy.x;
      const dy = targetWp.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // 슬로우 디버프 정리 및 적용
      const activeDebuffs = enemy.slowDebuffs.filter(d => d.expiresAt > currentTime);
      let slowMultiplier = 1.0;
      for (const debuff of activeDebuffs) {
        slowMultiplier *= (1 - debuff.slowPercent);
      }
      // 최소 속도 보장 (10%)
      slowMultiplier = Math.max(STABILITY_EFFECT.minSpeedMultiplier, slowMultiplier);

      if (dist < 8) {
        updatedEnemies.push({
          ...enemy,
          currentWaypointIndex: enemy.currentWaypointIndex + 1,
          slowDebuffs: activeDebuffs,
        });
      } else {
        // 적 이동속도에 가챠 모디파이어 + 슬로우 적용
        const modifiedSpeed = applyEnemySpeedModifier(enemy.speed) * slowMultiplier;
        const moveX = (dx / dist) * modifiedSpeed * deltaTime * 0.045;
        const moveY = (dy / dist) * modifiedSpeed * deltaTime * 0.045;
        updatedEnemies.push({
          ...enemy,
          slowDebuffs: activeDebuffs,
          x: enemy.x + moveX,
          y: enemy.y + moveY,
        });
      }
    }

    set({ enemies: updatedEnemies });

    // 3. 타워 공격 (가챠 모디파이어 적용)
    const { towerSlots, projectiles } = get();
    const currentEnemies = get().enemies;
    const newProjectiles: Projectile[] = [];

    for (const slot of towerSlots) {
      if (!slot.tower) continue;
      const tower = slot.tower;
      const config = TOWER_CONFIGS[tower.type];

      // 약화된 타워는 데미지 25% 감소 (50% → 25%)
      const weakenedMultiplier = tower.weakened ? 0.75 : 1.0;

      // 가챠 모디파이어 적용
      const modifiedRange = applyRangeModifier(tower.range);
      const modifiedFireRate = applyAttackSpeedModifier(tower.fireRate);
      const baseDamage = Math.floor(tower.damage * weakenedMultiplier);
      const modifiedDamage = applyDamageModifier(baseDamage);

      // 범위 내 가장 진행된 적 찾기 (모디파이어 적용된 범위 사용)
      let bestTarget: Enemy | null = null;
      let bestProgress = -1;

      for (const enemy of currentEnemies) {
        const dx = enemy.x - tower.x;
        const dy = enemy.y - tower.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= modifiedRange && enemy.currentWaypointIndex > bestProgress) {
          bestProgress = enemy.currentWaypointIndex;
          bestTarget = enemy;
        }
      }

      // 발사 (모디파이어 적용된 공격속도 사용)
      if (bestTarget && currentTime - tower.lastFired >= modifiedFireRate) {
        // AGGRESSIVE 타워: 크리/미스 결정
        let isCrit = false;
        let isMiss = false;
        let finalDamage = modifiedDamage;

        if (tower.type === "AGGRESSIVE") {
          const roll = rollAggressiveAttack(tower.level);
          if (roll === "miss") {
            isMiss = true;
            finalDamage = 0;
          } else if (roll === "crit") {
            isCrit = true;
            finalDamage = getAggressiveCritDamage(modifiedDamage);
          }
        }

        newProjectiles.push({
          id: `proj-${currentTime}-${Math.random()}`,
          x: tower.x,
          y: tower.y,
          targetId: bestTarget.id,
          speed: 10,
          damage: finalDamage,
          towerType: tower.type,
          isCrit,
          isMiss,
          towerLevel: tower.level,
          towerId: tower.id,
        });

        set({
          towerSlots: get().towerSlots.map(s =>
            s.tower?.id === tower.id
              ? { ...s, tower: { ...s.tower!, lastFired: currentTime } }
              : s
          ),
        });
      }
    }

    // 3-2. 영웅 공격 처리
    const heroStore = useHeroStore.getState();
    const deployedHeroes = heroStore.deployedHeroes;

    if (deployedHeroes.length > 0) {
      const heroAttacks = updateHeroCombat(
        deployedHeroes,
        currentEnemies.map(e => ({
          id: e.id,
          x: e.x,
          y: e.y,
          hp: e.hp,
          currentWaypointIndex: e.currentWaypointIndex,
        })),
        currentTime
      );

      // 영웅 발사체를 게임 발사체로 변환
      for (const attack of heroAttacks) {
        newProjectiles.push({
          id: attack.projectile.id,
          x: attack.projectile.x,
          y: attack.projectile.y,
          targetId: attack.projectile.targetId,
          speed: attack.projectile.speed,
          damage: attack.projectile.damage,
          towerType: "HERO",
          isCrit: attack.isCrit,
          heroInstanceId: attack.heroInstanceId,
        });

        // 영웅의 lastAttackTime 업데이트
        const updatedDeployedHeroes = heroStore.deployedHeroes.map(hero =>
          hero.instanceId === attack.heroInstanceId
            ? { ...hero, lastAttackTime: currentTime, targetId: attack.targetId }
            : hero
        );

        // heroStore 상태 직접 업데이트는 불가하므로
        // Zustand의 setState를 사용해야 하지만, 외부에서는 접근 어려움
        // 대신 useHeroStore.setState 사용
        useHeroStore.setState({ deployedHeroes: updatedDeployedHeroes });
      }
    }

    if (newProjectiles.length > 0) {
      set({ projectiles: [...projectiles, ...newProjectiles] });
    }

    // 4. 발사체 이동 및 명중
    const currentProjectiles = get().projectiles;
    const latestEnemies = get().enemies;
    const updatedProjectiles: Projectile[] = [];

    for (const proj of currentProjectiles) {
      const target = latestEnemies.find(e => e.id === proj.targetId);

      if (!target) {
        continue;
      }

      const dx = target.x - proj.x;
      const dy = target.y - proj.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= target.radius + 5) {
        get().damageEnemy(target.id, proj.damage, proj.towerType, proj);
        continue;
      }

      const moveX = (dx / dist) * proj.speed * deltaTime * 0.065;
      const moveY = (dy / dist) * proj.speed * deltaTime * 0.065;

      updatedProjectiles.push({
        ...proj,
        x: proj.x + moveX,
        y: proj.y + moveY,
      });
    }

    set({ projectiles: updatedProjectiles });

    // 5. 웨이브 완료 체크
    const finalState = get();
    if (
      finalState.enemiesToSpawn === 0 &&
      finalState.enemies.length === 0 &&
      finalState.phase === "combat"
    ) {
      // 파오캐식 보상 시스템:
      // 1. 웨이브 클리어 보너스
      const waveBonus = calculateWaveClearBonus(finalState.wave, currentWaveInfo?.goldModifier || 1);

      // 2. 이자 보너스 (보유 골드의 3%, 최대 30)
      const interest = calculateInterest(finalState.gold);

      // 총 보상
      const totalReward = waveBonus + interest;

      // HP 회복 - 5웨이브마다 1 HP, 보스전(BUBBLE) 후 2 HP
      const isBossWave = currentWaveInfo?.marketPhase === "BUBBLE";
      const hpRecovery = isBossWave ? 2 : (finalState.wave % 5 === 0 ? 1 : 0);
      const newHp = Math.min(finalState.maxCoreHp, finalState.coreHp + hpRecovery);

      // GROWTH 타워 스택 감소 (30% 유지)
      const updatedTowerSlots = finalState.towerSlots.map(slot => {
        if (slot.tower?.type === "GROWTH" && slot.tower.growthStacks) {
          return {
            ...slot,
            tower: {
              ...slot.tower,
              growthStacks: getGrowthStacksAfterWave(slot.tower.growthStacks),
            },
          };
        }
        return slot;
      });

      set({
        phase: "prep",
        gold: finalState.gold + totalReward,
        coreHp: newHp,
        prepTimeLeft: 15, // 15초 준비 시간
        prepStartTime: performance.now(),
        towerSlots: updatedTowerSlots,
        stats: {
          ...finalState.stats,
          goldEarned: finalState.stats.goldEarned + totalReward,
        },
      });
    }
  },

  spawnEnemy: () => {
    const { wave, waypoints, currentWaveInfo } = get();
    if (!waypoints.length || !currentWaveInfo) return;

    // 웨이브 정보에서 적 타입 선택
    const types = currentWaveInfo.enemyTypes;
    const type = types[Math.floor(Math.random() * types.length)];

    const baseStats = ENEMY_BASE_STATS[type];
    const startWp = waypoints[0];
    const difficulty = getDifficultySettings();

    // 새 밸런스: 웨이브 기반 스케일링 (파오캐식)
    const hpScale = calculateEnemyHPScale(wave) * difficulty.enemyHPMultiplier;
    const speedScale = calculateSpeedScale(wave);
    const goldRewardScale = difficulty.goldRewardMultiplier;

    // 스파이크 웨이브 표시
    const isSpikeWave = SPIKE_WAVES.includes(wave);

    // 골드 도둑: 후반 웨이브에서 더 많이 훔침
    const stealMultiplier = 1 + Math.floor(wave / 5) * 0.25;

    const newEnemy: Enemy = {
      id: `enemy-${wave}-${Date.now()}-${Math.random()}`,
      type,
      x: startWp.x,
      y: startWp.y + (Math.random() - 0.5) * 20,
      hp: Math.floor(baseStats.hp * hpScale),
      maxHp: Math.floor(baseStats.hp * hpScale),
      speed: baseStats.speed * speedScale,
      radius: baseStats.radius,
      currentWaypointIndex: 1,
      goldReward: Math.floor(BASE_KILL_REWARDS[type] * (currentWaveInfo.goldModifier || 1) * goldRewardScale),
      goldSteal: Math.floor(baseStats.goldSteal * stealMultiplier),
      slowDebuffs: [],
    };

    set(state => ({
      enemies: [...state.enemies, newEnemy],
      enemiesToSpawn: state.enemiesToSpawn - 1,
    }));
  },

  damageCore: (enemy) => {
    const { coreHp, gold, stats } = get();
    const newHp = coreHp - 1;

    // 기회비용 적은 골드도 훔쳐감!
    const stolenGold = Math.min(gold, enemy.goldSteal);

    set({
      coreHp: newHp,
      gold: gold - stolenGold,
      stats: {
        ...stats,
        enemiesLeaked: stats.enemiesLeaked + 1,
        goldStolenByEnemies: stats.goldStolenByEnemies + stolenGold,
      },
    });

    if (newHp <= 0) {
      get().endGame();
    }
  },

  damageEnemy: (enemyId, damage, towerType, projectile) => {
    const { enemies, stats, gold, towerSlots } = get();
    const enemy = enemies.find(e => e.id === enemyId);
    if (!enemy) return;

    // 1. MISS 체크 (AGGRESSIVE 타워)
    if (projectile?.isMiss) {
      // 미스 이펙트 표시
      get().addHitEffect({
        x: enemy.x,
        y: enemy.y,
        type: "miss",
        duration: HIT_EFFECT_CONFIG.critDuration,
      });
      return;
    }

    // 2. 상성 계산 (영웅은 상성 없음, 균일 데미지)
    let finalDamage = damage;

    if (towerType !== "HERO") {
      const towerConfig = TOWER_CONFIGS[towerType];
      if (towerConfig.strongAgainst.includes(enemy.type)) {
        finalDamage = Math.floor(damage * 1.5); // 50% 추가 데미지
      } else if (towerConfig.weakAgainst.includes(enemy.type)) {
        finalDamage = Math.floor(damage * 0.6); // 40% 감소
      }
    }

    // 3. GROWTH: 스택 보너스 적용 + 스택 추가
    if (towerType === "GROWTH" && projectile?.towerId) {
      const slot = towerSlots.find(s => s.tower?.id === projectile.towerId);
      if (slot?.tower) {
        const currentStacks = slot.tower.growthStacks || 0;
        const maxStacks = getGrowthMaxStacks(slot.tower.level);

        // 스택 보너스 적용
        if (currentStacks > 0) {
          finalDamage = Math.floor(finalDamage * getGrowthDamageMultiplier(currentStacks));
        }

        // 스택 추가 (별도 set으로 처리)
        if (currentStacks < maxStacks) {
          const newStacks = Math.min(currentStacks + GROWTH_EFFECT.stacksPerHit, maxStacks);
          set({
            towerSlots: towerSlots.map(s =>
              s.tower?.id === projectile.towerId
                ? { ...s, tower: { ...s.tower!, growthStacks: newStacks } }
                : s
            ),
          });

          // 스택 이펙트
          get().addHitEffect({
            x: enemy.x,
            y: enemy.y - 10,
            type: "stack",
            duration: HIT_EFFECT_CONFIG.stackDuration,
            value: newStacks,
          });
        }
      }
    }

    // 4. STABILITY: 슬로우 디버프 적용
    let updatedEnemy = enemy;
    if (towerType === "STABILITY" && projectile) {
      const towerLevel = projectile.towerLevel || 1;
      const slowPercent = getStabilitySlowPercent(towerLevel);
      const duration = getStabilityDuration(towerLevel);

      const newDebuff: SlowDebuff = {
        id: `slow-${Date.now()}-${Math.random()}`,
        slowPercent,
        expiresAt: performance.now() + duration,
        sourceId: projectile.id,
      };

      updatedEnemy = {
        ...enemy,
        slowDebuffs: [...enemy.slowDebuffs, newDebuff],
      };

      // 슬로우 이펙트
      get().addHitEffect({
        x: enemy.x,
        y: enemy.y,
        type: "slow",
        duration: HIT_EFFECT_CONFIG.slowDuration,
      });
    }

    // 5. AGGRESSIVE CRIT: 크리 이펙트 + 스플래시 처리
    if (towerType === "AGGRESSIVE" && projectile?.isCrit) {
      // 크리 이펙트
      get().addHitEffect({
        x: enemy.x,
        y: enemy.y,
        type: "crit",
        duration: HIT_EFFECT_CONFIG.critDuration,
        value: finalDamage,
      });

      // 스플래시 데미지 (주변 적에게)
      const splashDamage = getAggressiveSplashDamage(finalDamage);
      const currentEnemies = get().enemies;

      for (const other of currentEnemies) {
        if (other.id === enemyId) continue;
        const dx = other.x - enemy.x;
        const dy = other.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= AGGRESSIVE_EFFECT.splashRadius) {
          // 재귀 방지: HERO 타입으로 스플래시 데미지 적용
          get().damageEnemy(other.id, splashDamage, "HERO");
        }
      }

      // 스플래시 이펙트
      get().addHitEffect({
        x: enemy.x,
        y: enemy.y,
        type: "splash",
        duration: HIT_EFFECT_CONFIG.splashDuration,
      });
    }

    // 6. 데미지 적용
    const newHp = updatedEnemy.hp - finalDamage;

    if (newHp <= 0) {
      // 골드 보상에 가챠 모디파이어 적용
      const reward = applyGoldRewardModifier(enemy.goldReward);
      set({
        enemies: get().enemies.filter(e => e.id !== enemyId),
        gold: get().gold + reward,
        stats: {
          ...get().stats,
          totalDamageDealt: get().stats.totalDamageDealt + finalDamage,
          enemiesKilled: get().stats.enemiesKilled + 1,
          goldEarned: get().stats.goldEarned + reward,
        },
      });

      // 플레이어 영웅에게 EXP 부여
      const playerHeroState = usePlayerHeroStore.getState();
      if (playerHeroState.heroClass) {
        playerHeroState.gainExpFromEnemy(enemy.type, get().wave);
      }
    } else {
      set({
        enemies: get().enemies.map(e =>
          e.id === enemyId ? { ...updatedEnemy, hp: newHp } : e
        ),
        stats: {
          ...get().stats,
          totalDamageDealt: get().stats.totalDamageDealt + finalDamage,
        },
      });
    }
  },

  addHitEffect: (effect) => {
    const now = performance.now();
    const { hitEffects } = get();

    // 오래된 이펙트 정리 + 새 이펙트 추가
    const activeEffects = hitEffects.filter(e => now - e.createdAt < e.duration);

    set({
      hitEffects: [
        ...activeEffects,
        {
          ...effect,
          id: `effect-${now}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: now,
        },
      ],
    });
  },

  // ============================================
  // 상점 시스템
  // ============================================

  setNearbyShop: (shop) => {
    set({ nearbyShop: shop });
  },

  openShopModal: (type) => {
    set({
      openShop: type,
      isPaused: true,  // 상점 열면 자동 일시정지
    });
  },

  closeShopModal: () => {
    set({
      openShop: null,
      isPaused: false,  // 상점 닫으면 재개
    });
  },

  togglePause: () => {
    const { isPaused, openShop } = get();
    // 상점이 열려있으면 일시정지 토글 불가
    if (openShop) return;
    set({ isPaused: !isPaused });
  },

  setCanvasSize: (width, height) => {
    set({
      canvasWidth: width,
      canvasHeight: height,
    });
  },

  // ============================================
  // 투자 성향 분석 - 플레이 패턴 해석
  // ============================================

  analyzeInvestorType: (): InvestorType => {
    const { stats, wave, towerSlots, gold } = get();
    const { towersBuilt, avgGoldHeld, timesWeakened, goldStolenByEnemies, enemiesLeaked } = stats;

    const totalTowers = towersBuilt.STABILITY + towersBuilt.GROWTH + towersBuilt.AGGRESSIVE;

    // 타워를 거의 안 지음 = 무계획
    if (totalTowers <= 1) {
      return "무계획형";
    }

    // 평균 골드 보유량 계산
    const avgGold = avgGoldHeld.length > 0
      ? avgGoldHeld.reduce((a, b) => a + b, 0) / avgGoldHeld.length
      : 0;

    // 현금 보유가 매우 높음 = 현금보유형
    if (avgGold > 120 && totalTowers <= 2) {
      return "현금보유형";
    }

    // 안정형 비율
    const stabilityRatio = towersBuilt.STABILITY / Math.max(1, totalTowers);
    // 공격형 비율
    const aggressiveRatio = towersBuilt.AGGRESSIVE / Math.max(1, totalTowers);

    // 안정형 자산이 60% 이상
    if (stabilityRatio >= 0.6) {
      return "안정추구형";
    }

    // 공격형 자산이 50% 이상
    if (aggressiveRatio >= 0.5) {
      return "공격투자형";
    }

    // 그 외 균형
    return "균형투자형";
  },
}});

// 디버깅용 전역 변수 노출
if (typeof window !== "undefined") {
  (window as unknown as { __GAME_STORE__: typeof useGameStore }).__GAME_STORE__ = useGameStore;
}
