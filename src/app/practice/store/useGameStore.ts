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
  applyMaintenanceCostModifier,
  calculateHeroMaintenance,
  updateGachaSystems,
  useHeroStore,
  MAINTENANCE_CONFIG,
  type MaintenanceResult,
  type DeployedHero,
  updateHeroCombat,
  cleanupHeroesOnGameOver,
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
} from "@/lib/balance";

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

/** 최대 타워 레벨 */
export const MAX_TOWER_LEVEL = 10;

/** 업그레이드 비용 계산 (지수적 증가) */
const createUpgradeCostFn = (base: number, multiplier: number) => (level: number): number => {
  // 레벨 1->2: base, 레벨 9->10: 훨씬 비쌈
  // 공식: base * (1.35 ^ (level - 1)) * multiplier
  return Math.floor(base * Math.pow(1.35, level - 1) * multiplier);
};

/** 타워 설정 - 명확한 trade-off */
export const TOWER_CONFIGS: Record<TowerType, TowerConfig> = {
  STABILITY: {
    name: "안정형 자산",
    cost: 60,
    maintenance: 8,   // 15 → 8 (유지비 인하)
    range: 130,
    damage: 12,
    fireRate: 600,
    description: "변동성/악재에 강함, 기회비용에 약함",
    weakness: "기회비용 적에게 약함 (느린 공격)",
    strongAgainst: ["VOLATILITY", "BAD_NEWS"],
    weakAgainst: ["OPPORTUNITY"],
    upgradeCost: createUpgradeCostFn(30, 1.0),  // 30, 40, 55, 74, 100...
  },
  GROWTH: {
    name: "성장형 자산",
    cost: 80,
    maintenance: 5,   // 8 → 5 (유지비 인하)
    range: 110,
    damage: 18,
    fireRate: 700,
    description: "균형잡힌 성능, 레벨업 효과 좋음",
    weakness: "과열 국면에서 효율 저하",
    strongAgainst: ["BAD_NEWS"],
    weakAgainst: ["OVERHEAT"],
    upgradeCost: createUpgradeCostFn(35, 1.1),  // 38, 52, 70, 95, 128...
  },
  AGGRESSIVE: {
    name: "기회추구 자산",
    cost: 100,
    maintenance: 3,   // 5 → 3 (유지비 인하)
    range: 90,
    damage: 35,
    fireRate: 1000,
    description: "빠른 처치, 기회비용 적에 특효",
    weakness: "변동성에 취약 (느린 공격속도)",
    strongAgainst: ["OPPORTUNITY", "OVERHEAT"],
    weakAgainst: ["VOLATILITY"],
    upgradeCost: createUpgradeCostFn(45, 1.2),  // 54, 73, 98, 133, 179...
  },
};

/** 적 설정 - RPG 밸런스: 초반 쉬움, 중반 도전, 후반 극한 */
export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  VOLATILITY: {
    name: "변동성",
    hp: 20,           // 25 → 20 (초반 더 쉽게)
    speed: 1.8,       // 2.0 → 1.8 (약간 느리게)
    radius: 10,
    goldReward: 10,   // 6 → 10 (보상 증가!)
    goldSteal: 0,
    description: "빠르고 많이 온다",
  },
  BAD_NEWS: {
    name: "악재",
    hp: 80,           // 100 → 80 (초반 완화)
    speed: 0.55,      // 0.5 → 0.55
    radius: 18,
    goldReward: 25,   // 15 → 25 (보상 증가!)
    goldSteal: 0,
    description: "느리지만 단단하다",
  },
  OPPORTUNITY: {
    name: "기회비용",
    hp: 50,           // 70 → 50 (잡기 쉽게)
    speed: 1.5,       // 1.4 → 1.5 (더 빠르게 - 긴장감)
    radius: 14,
    goldReward: 20,   // 12 → 20 (보상 증가!)
    goldSteal: 40,    // 50 → 40 (덜 훔침)
    description: "놓치면 손해가 크다",
  },
  OVERHEAT: {
    name: "과열",
    hp: 250,          // 350 → 250 (보스 완화)
    speed: 0.45,      // 0.4 → 0.45
    radius: 24,
    goldReward: 60,   // 40 → 60 (보스 보상 증가!)
    goldSteal: 0,
    description: "강력한 보스급 리스크",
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
  // 개발 모드에서 전역 접근 허용 (테스트용)
  if (typeof window !== 'undefined') {
    (window as any).__GAME_STORE__ = { set, get };
  }
  return {
  phase: "idle",
  wave: 0,
  coreHp: 20,      // 15 → 20 (RPG: 조금 더 여유)
  maxCoreHp: 20,
  gold: 150,       // 100 → 150 (RPG: 초반 전략 선택 가능)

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
      gold: 150,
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
      coreX: lastWp.x,
      coreY: lastWp.y,
      stats: { ...createInitialStats(), startTime: Date.now(), avgGoldHeld: [150] },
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

    set({
      phase: "combat",
      wave: newWave,
      currentWaveInfo: waveInfo,
      nextWaveInfo: nextWaveInfo,
      enemiesToSpawn: waveInfo.enemyCount,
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
      gold: 150,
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

    const config = TOWER_CONFIGS[towerType];
    if (gold < config.cost) return false;

    const slot = towerSlots.find(s => s.id === slotId);
    if (!slot || slot.tower) return false;

    const newTower: Tower = {
      id: `tower-${Date.now()}`,
      type: towerType,
      x: slot.x,
      y: slot.y,
      level: 1,
      range: config.range,
      damage: config.damage,
      fireRate: config.fireRate,
      lastFired: 0,
      weakened: false,
      growthStacks: towerType === "GROWTH" ? 0 : undefined, // GROWTH 타워 스택
    };

    const newTowersBuilt = { ...stats.towersBuilt };
    newTowersBuilt[towerType] = (newTowersBuilt[towerType] || 0) + 1;

    set({
      gold: gold - config.cost,
      towerSlots: towerSlots.map(s =>
        s.id === slotId ? { ...s, tower: newTower } : s
      ),
      selectedSlotId: null,
      selectedTowerId: newTower.id,
      stats: {
        ...stats,
        goldSpent: stats.goldSpent + config.cost,
        towersBuilt: newTowersBuilt,
      },
    });

    return true;
  },

  upgradeTower: (towerId) => {
    const { gold, towerSlots, stats, phase } = get();
    if (phase !== "prep" && phase !== "combat") return false;  // 전투 중에도 업그레이드 가능

    const slot = towerSlots.find(s => s.tower?.id === towerId);
    if (!slot || !slot.tower) return false;

    const tower = slot.tower;
    const config = TOWER_CONFIGS[tower.type];
    const cost = config.upgradeCost(tower.level);

    if (gold < cost) return false;
    if (tower.level >= MAX_TOWER_LEVEL) return false; // 최대 레벨 10

    // 레벨별 스탯 증가량 (점감 효과)
    // 초반 레벨: 큰 효과, 후반 레벨: 작은 효과
    const level = tower.level;

    // 데미지: 레벨 1-3은 25%, 4-6은 18%, 7-10은 12%
    const damageMultiplier = level <= 3 ? 1.25 : level <= 6 ? 1.18 : 1.12;

    // 범위: 레벨 1-5는 +12, 6-10은 +8
    const rangeIncrease = level <= 5 ? 12 : 8;

    // 공격속도: 최소값 제한 (타워별로 다름)
    // STABILITY: 최소 350ms, GROWTH: 최소 400ms, AGGRESSIVE: 최소 500ms
    const minFireRate = tower.type === "STABILITY" ? 350 : tower.type === "GROWTH" ? 400 : 500;
    const fireRateReduction = level <= 3 ? 50 : level <= 6 ? 35 : 20;

    const upgradedTower: Tower = {
      ...tower,
      level: tower.level + 1,
      damage: Math.floor(tower.damage * damageMultiplier),
      range: tower.range + rangeIncrease,
      fireRate: Math.max(minFireRate, tower.fireRate - fireRateReduction),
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
    const { phase, prepTimeLeft } = get();
    if (phase !== "prep") return;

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
      // 웨이브 클리어 보너스 - RPG 스타일: 웨이브 진행에 따라 증가
      const baseBonus = 25;  // 15 → 25 (기본 보상 증가)
      const waveScaleBonus = finalState.wave * 5;  // 웨이브당 +5 골드
      const waveBonus = Math.floor((baseBonus + waveScaleBonus) * (currentWaveInfo?.goldModifier || 1));

      // HP 회복 - 5웨이브마다 1 HP 회복 (보스전 후 보너스)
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
        gold: finalState.gold + waveBonus,
        coreHp: newHp,
        prepTimeLeft: 15, // 20 → 15초 (빠른 페이스)
        prepStartTime: performance.now(),
        towerSlots: updatedTowerSlots,
        stats: {
          ...finalState.stats,
          goldEarned: finalState.stats.goldEarned + waveBonus,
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

    const config = ENEMY_CONFIGS[type];
    const startWp = waypoints[0];

    // 난이도 스케일링 - RPG 밸런스: 점진적 상승
    // HP: 웨이브 1-5는 완만, 이후 점진적 증가
    // 웨이브 1: 1.0x, 웨이브 5: 1.15x, 웨이브 10: 1.6x, 웨이브 15: 2.2x
    const baseScale = wave <= 5 ? (wave - 1) * 0.04 : 0.16 + (wave - 5) * 0.09;
    const expScale = Math.pow(Math.max(0, wave - 5) / 15, 1.3) * 0.3;
    const hpMultiplier = 1 + baseScale + expScale;
    // 속도: 웨이브가 높을수록 조금씩 빨라짐 (최대 1.4배)
    const speedMultiplier = Math.min(1.4, 1 + (wave - 1) * 0.025);
    // 골드 도둑: 후반 웨이브에서 더 많이 훔침
    const stealMultiplier = 1 + Math.floor(wave / 5) * 0.3;

    const newEnemy: Enemy = {
      id: `enemy-${wave}-${Date.now()}-${Math.random()}`,
      type,
      x: startWp.x,
      y: startWp.y + (Math.random() - 0.5) * 20,
      hp: Math.floor(config.hp * hpMultiplier),
      maxHp: Math.floor(config.hp * hpMultiplier),
      speed: config.speed * speedMultiplier,
      radius: config.radius,
      currentWaypointIndex: 1,
      goldReward: Math.floor(config.goldReward * (currentWaveInfo.goldModifier || 1)),
      goldSteal: Math.floor(config.goldSteal * stealMultiplier),
      slowDebuffs: [], // STABILITY 슬로우 디버프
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
}});  // return + create 닫기
