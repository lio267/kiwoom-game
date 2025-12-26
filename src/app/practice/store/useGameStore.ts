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
  updateGachaSystems,
} from "@/lib/gacha";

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
  towerType: TowerType;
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

/** 적 설정 - 초반 완화, 후반 강화 */
export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  VOLATILITY: {
    name: "변동성",
    hp: 25,           // 40 → 25 (초반 완화)
    speed: 2.0,       // 1.8 → 2.0
    radius: 10,
    goldReward: 6,    // 8 → 6
    goldSteal: 0,
    description: "빠르고 많이 온다",
  },
  BAD_NEWS: {
    name: "악재",
    hp: 100,          // 150 → 100 (초반 완화)
    speed: 0.5,       // 0.55 → 0.5 (초반 완화)
    radius: 18,
    goldReward: 15,   // 20 → 15
    goldSteal: 0,
    description: "느리지만 단단하다",
  },
  OPPORTUNITY: {
    name: "기회비용",
    hp: 70,           // 45 → 70
    speed: 1.4,       // 1.2 → 1.4
    radius: 14,
    goldReward: 12,   // 15 → 12
    goldSteal: 50,    // 30 → 50 (더 많이 훔침!)
    description: "놓치면 손해가 크다",
  },
  OVERHEAT: {
    name: "과열",
    hp: 350,          // 200 → 350
    speed: 0.4,       // 0.35 → 0.4
    radius: 24,
    goldReward: 40,   // 50 → 40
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

export const TOWER_COLORS: Record<TowerType, string> = {
  STABILITY: "#3B82F6",   // 파랑 (안정)
  GROWTH: "#10B981",      // 초록 (성장)
  AGGRESSIVE: "#F97316",  // 주황 (공격)
};

/** 시장 국면 설정 */
export const MARKET_PHASES: Record<MarketPhase, { name: string; color: string }> = {
  BULL: { name: "상승장", color: "#10B981" },
  SIDEWAYS: { name: "횡보장", color: "#6B7280" },
  BEAR: { name: "하락장", color: "#EF4444" },
  LIQUIDITY: { name: "유동성 위축", color: "#F59E0B" },
  BUBBLE: { name: "과열 국면", color: "#8B5CF6" },
};

/** 웨이브 시나리오 - 각 웨이브의 시장 상황 (난이도 상향) */
const WAVE_SCENARIOS: WaveInfo[] = [
  {
    wave: 1,
    marketPhase: "SIDEWAYS",
    marketName: "시장 관망기",
    description: "투자자들이 관망하는 시기입니다.",
    enemyTypes: ["VOLATILITY"],
    enemyCount: 5,
    goldModifier: 1.0,
    maintenanceModifier: 1.0,
    warningText: "기본적인 리스크에 대비하세요.",
    termExplanation: "횡보장: 주가가 큰 방향 없이 일정 범위 내에서 오르내리는 시장 상황",
  },
  {
    wave: 2,
    marketPhase: "BULL",
    marketName: "상승장 진입",
    description: "기회가 많지만 놓치면 손해!",
    enemyTypes: ["OPPORTUNITY", "VOLATILITY"],
    enemyCount: 7,
    goldModifier: 1.3,
    maintenanceModifier: 1.0,
    warningText: "기회비용 적은 빨리 처치해야 합니다!",
    termExplanation: "상승장(Bull Market): 주가가 지속적으로 상승하는 시장. 투자 기회가 많지만, 놓치면 기회비용이 발생",
  },
  {
    wave: 3,
    marketPhase: "BEAR",
    marketName: "조정 국면",
    description: "변동성이 급증합니다.",
    enemyTypes: ["VOLATILITY", "VOLATILITY", "BAD_NEWS"],
    enemyCount: 10,
    goldModifier: 0.8,
    maintenanceModifier: 1.2,
    warningText: "변동성 폭풍! 안정형 자산이 필요합니다.",
    termExplanation: "조정(Correction): 상승 후 10~20% 하락하는 현상. 건강한 시장에서도 주기적으로 발생",
  },
  {
    wave: 4,
    marketPhase: "LIQUIDITY",
    marketName: "유동성 위축",
    description: "유지비가 급증합니다!",
    enemyTypes: ["BAD_NEWS", "OPPORTUNITY"],
    enemyCount: 12,
    goldModifier: 0.7,
    maintenanceModifier: 2.0,
    warningText: "경고: 유지비 2배! 현금이 부족하면 위험합니다.",
    termExplanation: "유동성 위축: 시장에 돈이 부족해지는 상황. 자산을 팔기 어렵고, 유지 비용 부담이 증가",
  },
  {
    wave: 5,
    marketPhase: "BUBBLE",
    marketName: "버블 국면",
    description: "과열 리스크가 등장합니다!",
    enemyTypes: ["OVERHEAT", "OPPORTUNITY", "VOLATILITY"],
    enemyCount: 10,
    goldModifier: 1.3,
    maintenanceModifier: 1.5,
    warningText: "보스 출현! 기회추구형 자산이 효과적입니다.",
    termExplanation: "버블(Bubble): 자산 가격이 실제 가치보다 과도하게 부풀려진 상태. 언젠가 터질 위험이 있음",
  },
  {
    wave: 6,
    marketPhase: "BEAR",
    marketName: "급락장",
    description: "모든 것이 쏟아집니다.",
    enemyTypes: ["VOLATILITY", "BAD_NEWS", "OPPORTUNITY"],
    enemyCount: 22,
    goldModifier: 0.5,
    maintenanceModifier: 1.8,
    warningText: "대폭락! 포트폴리오가 버틸 수 있을까요?",
    termExplanation: "하락장(Bear Market): 주가가 20% 이상 하락하는 시장. 공포와 패닉 매도가 발생",
  },
  {
    wave: 7,
    marketPhase: "LIQUIDITY",
    marketName: "신용 경색",
    description: "현금이 최고입니다.",
    enemyTypes: ["BAD_NEWS", "OVERHEAT", "OPPORTUNITY"],
    enemyCount: 14,
    goldModifier: 0.4,
    maintenanceModifier: 2.5,
    warningText: "극심한 유동성 위기! 타워가 약화될 수 있습니다.",
    termExplanation: "신용 경색(Credit Crunch): 금융기관들이 대출을 꺼리는 상황. 2008년 금융위기의 주요 원인",
  },
  {
    wave: 8,
    marketPhase: "BUBBLE",
    marketName: "버블 붕괴 전야",
    description: "모든 리스크가 동시에!",
    enemyTypes: ["OVERHEAT", "VOLATILITY", "OPPORTUNITY", "BAD_NEWS"],
    enemyCount: 25,
    goldModifier: 0.8,
    maintenanceModifier: 2.2,
    warningText: "폭풍 전야입니다. 준비되셨나요?",
    termExplanation: "버블 붕괴 전야: 과열된 시장이 곧 무너질 조짐. 현명한 투자자들은 이때 현금을 확보",
  },
  {
    wave: 9,
    marketPhase: "BEAR",
    marketName: "대공황",
    description: "역사적인 폭락이 시작됩니다.",
    enemyTypes: ["VOLATILITY", "VOLATILITY", "BAD_NEWS", "BAD_NEWS"],
    enemyCount: 30,
    goldModifier: 0.3,
    maintenanceModifier: 2.5,
    warningText: "대공황! 모든 자산이 흔들립니다.",
    termExplanation: "대공황(Great Depression): 1929년 시작된 역사상 최악의 경제 위기. 주가 89% 폭락, 회복에 25년 소요",
  },
  {
    wave: 10,
    marketPhase: "LIQUIDITY",
    marketName: "뱅크런",
    description: "금융 시스템이 마비됩니다.",
    enemyTypes: ["OPPORTUNITY", "OPPORTUNITY", "OVERHEAT"],
    enemyCount: 20,
    goldModifier: 0.2,
    maintenanceModifier: 3.0,
    warningText: "뱅크런! 유지비 3배, 생존이 우선입니다.",
    termExplanation: "뱅크런(Bank Run): 예금자들이 한꺼번에 돈을 찾으려는 현상. 건전한 은행도 파산 가능",
  },
  {
    wave: 11,
    marketPhase: "BUBBLE",
    marketName: "데드캣 바운스",
    description: "반등인가, 함정인가?",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "VOLATILITY", "OPPORTUNITY"],
    enemyCount: 24,
    goldModifier: 1.0,
    maintenanceModifier: 2.0,
    warningText: "보스 2마리! 속지 마세요.",
    termExplanation: "데드캣 바운스(Dead Cat Bounce): 급락 후 일시적 반등. '죽은 고양이도 높은 곳에서 떨어지면 튀어오른다'는 의미",
  },
  {
    wave: 12,
    marketPhase: "BEAR",
    marketName: "장기 침체",
    description: "끝이 보이지 않습니다.",
    enemyTypes: ["BAD_NEWS", "BAD_NEWS", "VOLATILITY", "OPPORTUNITY"],
    enemyCount: 35,
    goldModifier: 0.4,
    maintenanceModifier: 2.5,
    warningText: "긴 터널입니다. 버틸 수 있나요?",
    termExplanation: "장기 침체(Secular Stagnation): 경제 성장이 오랜 기간 정체되는 현상. 일본의 '잃어버린 30년'이 대표적",
  },
  {
    wave: 13,
    marketPhase: "LIQUIDITY",
    marketName: "양적 긴축",
    description: "유동성이 고갈됩니다.",
    enemyTypes: ["OVERHEAT", "BAD_NEWS", "OPPORTUNITY"],
    enemyCount: 28,
    goldModifier: 0.3,
    maintenanceModifier: 3.5,
    warningText: "유지비 3.5배! 포트폴리오 점검 필수.",
    termExplanation: "양적 긴축(QT): 중앙은행이 시장의 돈을 회수하는 정책. 양적 완화(QE)의 반대 개념",
  },
  {
    wave: 14,
    marketPhase: "BUBBLE",
    marketName: "하이퍼 버블",
    description: "극단적인 시장 상황입니다.",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "OVERHEAT", "VOLATILITY"],
    enemyCount: 22,
    goldModifier: 0.5,
    maintenanceModifier: 2.5,
    warningText: "보스 3마리! 최강의 시험입니다.",
    termExplanation: "하이퍼 버블: 극단적으로 과열된 시장. 2000년 닷컴버블, 2021년 밈주식 광풍이 예시",
  },
  {
    wave: 15,
    marketPhase: "BEAR",
    marketName: "최후의 심판",
    description: "모든 것이 쏟아집니다.",
    enemyTypes: ["OVERHEAT", "OVERHEAT", "BAD_NEWS", "VOLATILITY", "OPPORTUNITY"],
    enemyCount: 40,
    goldModifier: 0.2,
    maintenanceModifier: 3.0,
    warningText: "최종 보스 웨이브! 여기까지 온 것을 축하합니다.",
    termExplanation: "블랙 스완(Black Swan): 예측 불가능하고 극단적인 충격을 주는 사건. 발생 확률은 낮지만 영향은 막대함",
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
  waypoints: Waypoint[];

  enemiesToSpawn: number;
  nextSpawnTime: number;
  currentWaveInfo: WaveInfo | null;
  nextWaveInfo: WaveInfo | null;

  // 준비 페이즈 타이머
  prepTimeLeft: number;
  prepStartTime: number;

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
  damageEnemy: (enemyId: string, damage: number, towerType: TowerType) => void;
  payMaintenance: () => void;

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
  coreHp: 15,      // 더 낮은 HP로 긴장감
  maxCoreHp: 15,
  gold: 100,       // 시작 골드 낮춤

  selectedSlotId: null,
  selectedTowerId: null,

  enemies: [],
  towerSlots: [],
  projectiles: [],
  waypoints: [],

  enemiesToSpawn: 0,
  nextSpawnTime: 0,
  currentWaveInfo: null,
  nextWaveInfo: null,

  prepTimeLeft: 0,
  prepStartTime: 0,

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
      coreHp: 15,
      maxCoreHp: 15,
      gold: 100,
      selectedSlotId: null,
      selectedTowerId: null,
      enemies: [],
      towerSlots: createTowerSlots(canvasWidth, canvasHeight),
      projectiles: [],
      waypoints,
      enemiesToSpawn: 0,
      nextSpawnTime: 0,
      currentWaveInfo: null,
      nextWaveInfo: getWaveInfo(1),
      prepTimeLeft: 25,
      prepStartTime: performance.now(),
      coreX: lastWp.x,
      coreY: lastWp.y,
      stats: { ...createInitialStats(), startTime: Date.now(), avgGoldHeld: [100] },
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
    const { towerSlots, gold, currentWaveInfo, stats } = get();
    const nextWaveInfo = get().nextWaveInfo;
    if (!nextWaveInfo) return;

    let totalMaintenance = 0;
    const updatedSlots = towerSlots.map(slot => {
      if (!slot.tower) return slot;
      const config = TOWER_CONFIGS[slot.tower.type];
      // 유지비에 웨이브 배율 적용 후 가챠 모디파이어 적용
      const baseMaintenance = Math.floor(config.maintenance * nextWaveInfo.maintenanceModifier);
      const maintenance = applyMaintenanceCostModifier(baseMaintenance);
      totalMaintenance += maintenance;
      return slot;
    });

    // 유지비 지불 가능 여부
    if (gold >= totalMaintenance) {
      // 정상 지불
      set({
        gold: gold - totalMaintenance,
        towerSlots: updatedSlots.map(slot => ({
          ...slot,
          tower: slot.tower ? { ...slot.tower, weakened: false } : null,
        })),
        stats: {
          ...stats,
          maintenancePaid: stats.maintenancePaid + totalMaintenance,
          goldLostToMaintenance: stats.goldLostToMaintenance + totalMaintenance,
        },
      });
    } else {
      // 유지비 부족 - 타워 약화!
      const deficit = totalMaintenance - gold;
      set({
        gold: 0,
        towerSlots: updatedSlots.map(slot => ({
          ...slot,
          tower: slot.tower ? { ...slot.tower, weakened: true } : null,
        })),
        stats: {
          ...stats,
          maintenancePaid: stats.maintenancePaid + gold,
          goldLostToMaintenance: stats.goldLostToMaintenance + gold,
          timesWeakened: stats.timesWeakened + 1,
        },
      });
    }
  },

  getTotalMaintenance: () => {
    const { towerSlots, nextWaveInfo } = get();
    if (!nextWaveInfo) return 0;

    return towerSlots.reduce((total, slot) => {
      if (!slot.tower) return total;
      const config = TOWER_CONFIGS[slot.tower.type];
      // 유지비에 웨이브 배율 적용 후 가챠 모디파이어 적용
      const baseMaintenance = Math.floor(config.maintenance * nextWaveInfo.maintenanceModifier);
      return total + applyMaintenanceCostModifier(baseMaintenance);
    }, 0);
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
      coreHp: 15,
      gold: 100,
      selectedSlotId: null,
      selectedTowerId: null,
      enemies: [],
      towerSlots: [],
      projectiles: [],
      waypoints: [],
      enemiesToSpawn: 0,
      currentWaveInfo: null,
      nextWaveInfo: null,
      prepTimeLeft: 0,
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

    // 2. 적 이동 (속도 모디파이어 적용)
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

      if (dist < 8) {
        updatedEnemies.push({
          ...enemy,
          currentWaypointIndex: enemy.currentWaypointIndex + 1,
        });
      } else {
        // 적 이동속도에 가챠 모디파이어 적용
        const modifiedSpeed = applyEnemySpeedModifier(enemy.speed);
        const moveX = (dx / dist) * modifiedSpeed * deltaTime * 0.045;
        const moveY = (dy / dist) * modifiedSpeed * deltaTime * 0.045;
        updatedEnemies.push({
          ...enemy,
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
        newProjectiles.push({
          id: `proj-${currentTime}-${Math.random()}`,
          x: tower.x,
          y: tower.y,
          targetId: bestTarget.id,
          speed: 10,
          damage: modifiedDamage,
          towerType: tower.type,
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
        get().damageEnemy(target.id, proj.damage, proj.towerType);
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
      // 웨이브 클리어 보너스
      const waveBonus = Math.floor(15 * (currentWaveInfo?.goldModifier || 1));

      set({
        phase: "prep",
        gold: finalState.gold + waveBonus,
        prepTimeLeft: 20, // 준비 시간 20초
        prepStartTime: performance.now(),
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

    // 난이도 스케일링 - 초반 완화, 후반 강화
    // HP: 웨이브 1-3은 완만, 이후 급격히 증가
    // 웨이브 1: 1.0x, 웨이브 3: 1.1x, 웨이브 5: 1.5x, 웨이브 10: 2.5x, 웨이브 15: 4.0x
    const baseScale = wave <= 3 ? (wave - 1) * 0.05 : 0.1 + (wave - 3) * 0.2;
    const expScale = Math.pow(Math.max(0, wave - 3) / 10, 1.5) * 0.5;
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

  damageEnemy: (enemyId, damage, towerType) => {
    const { enemies, stats, gold, currentWaveInfo } = get();
    const enemy = enemies.find(e => e.id === enemyId);
    if (!enemy) return;

    // 상성 계산
    const towerConfig = TOWER_CONFIGS[towerType];
    let finalDamage = damage;

    if (towerConfig.strongAgainst.includes(enemy.type)) {
      finalDamage = Math.floor(damage * 1.5); // 50% 추가 데미지
    } else if (towerConfig.weakAgainst.includes(enemy.type)) {
      finalDamage = Math.floor(damage * 0.6); // 40% 감소
    }

    const newHp = enemy.hp - finalDamage;

    if (newHp <= 0) {
      // 골드 보상에 가챠 모디파이어 적용
      const reward = applyGoldRewardModifier(enemy.goldReward);
      set({
        enemies: enemies.filter(e => e.id !== enemyId),
        gold: gold + reward,
        stats: {
          ...stats,
          totalDamageDealt: stats.totalDamageDealt + finalDamage,
          enemiesKilled: stats.enemiesKilled + 1,
          goldEarned: stats.goldEarned + reward,
        },
      });
    } else {
      set({
        enemies: enemies.map(e =>
          e.id === enemyId ? { ...e, hp: newHp } : e
        ),
        stats: {
          ...stats,
          totalDamageDealt: stats.totalDamageDealt + finalDamage,
        },
      });
    }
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
