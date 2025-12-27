/**
 * 가챠 시스템 타입 정의
 */

// ============================================
// 영웅 관련 타입
// ============================================

export type HeroGrade = "C" | "B" | "A" | "S" | "SS";

// ============================================
// 영웅 기본 스탯 (레벨1, 1성, 중립값)
// ============================================

export interface HeroBaseStats {
  damage: number;        // 기본 공격력
  attackSpeed: number;   // 공격 간격 (ms) - 낮을수록 빠름
  range: number;         // 사거리 (픽셀)
  critChance: number;    // 치명타 확률 (0~1)
  critDamage: number;    // 치명타 배율 (1.5 = 150%)
}

// ============================================
// 계산된 최종 스탯
// ============================================

export interface ComputedStats extends HeroBaseStats {
  /** 적용된 등급 배율 */
  gradeMultiplier: number;
  /** 적용된 별 배율 */
  starMultiplier: number;
  /** 적용된 레벨 배율 */
  levelMultiplier: number;
  /** 최종 DPS 추정치 */
  estimatedDps: number;
}

export interface HeroDefinition {
  id: string;
  name: string;
  grade: HeroGrade;
  description: string;
  passiveSkill: PassiveSkill;
  activeSkill: ActiveSkill;
  icon: string; // 이모지 또는 아이콘 경로
  /** 기본 스탯 (레벨1, 1성, 중립값) */
  baseStats: HeroBaseStats;
}

export interface OwnedHero {
  heroId: string;
  stars: number; // 1~5
  shards: number; // 중복 시 획득하는 조각
  level: number; // 1~50
}

export interface PassiveSkill {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
}

export interface ActiveSkill {
  id: string;
  name: string;
  description: string;
  cooldown: number; // 초 단위
  effect: SkillEffect;
}

export type SkillEffect =
  | { type: "damage_boost"; value: number; duration: number }
  | { type: "speed_debuff"; value: number; duration: number }
  | { type: "gold_boost"; value: number; duration: number }
  | { type: "heal"; value: number }
  | { type: "instant_damage"; value: number }
  | { type: "shield"; value: number; duration: number }
  | { type: "instant_gold"; value: number };

// ============================================
// 아이템 관련 타입
// ============================================

export type ItemType = "consumable" | "equipment";
export type ItemRarity = "common" | "uncommon" | "rare" | "epic";

export interface ItemDefinition {
  id: string;
  name: string;
  type: ItemType;
  rarity: ItemRarity;
  description: string;
  icon: string;
  effect: ItemEffect;
  price: number; // 상점 구매 가격
}

export type ItemEffect =
  | { type: "modifier"; modifiers: Modifier[] }
  | { type: "instant_heal"; value: number }
  | { type: "instant_gold"; value: number }
  | { type: "temp_boost"; modifiers: Modifier[]; duration: number };

export interface OwnedItem {
  itemId: string;
  quantity: number;
}

export interface EquippedItem {
  itemId: string;
  slot: number; // 0, 1, 2 (최대 3개)
}

// ============================================
// 모디파이어 관련 타입
// ============================================

export type ModifierTarget =
  | "tower_damage"
  | "tower_attack_speed"
  | "tower_range"
  | "enemy_speed"
  | "gold_reward"
  | "maintenance_cost"
  | "core_hp_regen";

export interface Modifier {
  target: ModifierTarget;
  operation: "add" | "multiply";
  value: number;
}

export interface TimedModifier {
  id: string;
  modifier: Modifier;
  expiresAt: number; // timestamp
  source: string; // 어디서 왔는지 (스킬, 아이템 등)
}

// ============================================
// 가챠 관련 타입
// ============================================

export interface GachaState {
  totalPulls: number;
  pullsSinceLastSS: number; // SS 뽑은 후 카운트
  pullsSinceLastS: number; // S 뽑은 후 카운트
}

export interface PullResult {
  hero: HeroDefinition;
  isNew: boolean;
  shardsGained: number;
  isPity: boolean;
}

// ============================================
// 덱 관련 타입
// ============================================

export interface DeckSlot {
  heroId: string | null;
  cooldownRemaining: number; // 액티브 스킬 쿨다운
}

export type Deck = [DeckSlot, DeckSlot, DeckSlot]; // 최대 3명

// ============================================
// 배치된 영웅 유닛 (전투용)
// ============================================

export interface DeployedHero {
  /** 고유 인스턴스 ID */
  instanceId: string;
  /** 영웅 ID (정의 참조용) */
  heroId: string;
  /** 배치 위치 X */
  x: number;
  /** 배치 위치 Y */
  y: number;
  /** 계산된 스탯 */
  computedStats: ComputedStats;
  /** 마지막 공격 시간 */
  lastAttackTime: number;
  /** 현재 타겟 ID */
  targetId: string | null;
  /** 배치 슬롯 ID (연결용) */
  slotId: string | null;
}

// ============================================
// 유지비 관련 타입
// ============================================

export interface MaintenanceResult {
  baseCost: number;           // 기본 유지비 (타워 + 덱 영웅)
  gradeBonus: number;         // 영웅 등급 추가 유지비
  flatDelta: number;          // 평탄 조정 (아이템/모디파이어)
  multiplier: number;         // 배율 (웨이브 + 아이템/모디파이어)
  finalCost: number;          // 최종 유지비
  paid: number;               // 실제 지불한 금액
  unpaid: number;             // 미납 금액
  hpDamage: number;           // HP 손실
  waveNumber: number;         // 웨이브 번호
  timestamp: number;          // 기록 시각
}

export interface MaintenanceConfig {
  towerCostPerUnit: number;   // 타워당 기본 비용
  heroCostPerUnit: number;    // 덱 영웅당 기본 비용
  gradeWeights: Record<HeroGrade, number>; // 등급별 추가 비용
  startWave: number;          // 유지비 시작 웨이브 (11)
}

// ============================================
// 디버그 관련 타입
// ============================================

export interface DebugState {
  heroCatalogLength: number;
  lastDrawResults: PullResult[];
  pityCounter: number;
  softPityProgress: number;
  gold: number;
  lastSpendGoldResult: boolean | null;
}

// ============================================
// 등급별 상수
// ============================================

export const GRADE_PROBABILITIES: Record<HeroGrade, number> = {
  C: 0.50,
  B: 0.30,
  A: 0.15,
  S: 0.04,
  SS: 0.01,
};

export const DUPLICATE_SHARDS: Record<HeroGrade, number> = {
  C: 5,
  B: 10,
  A: 20,
  S: 35,
  SS: 60,
};

export const STAR_UPGRADE_COSTS: Record<number, number> = {
  1: 30, // 1성 -> 2성
  2: 60, // 2성 -> 3성
  3: 100, // 3성 -> 4성
  4: 150, // 4성 -> 5성
};

export const PITY_CONFIG = {
  softPityStart: 60,
  hardPity: 80,
  softPityIncrement: 0.004, // 0.4%씩 증가
};

export const GACHA_COST = 100; // 1회 뽑기 비용
export const GACHA_10_COST = 900; // 10회 뽑기 비용 (10% 할인)

// ============================================
// 유지비 상수
// ============================================

export const MAINTENANCE_CONFIG: MaintenanceConfig = {
  towerCostPerUnit: 4,
  heroCostPerUnit: 8,
  gradeWeights: {
    C: 0,
    B: 2,
    A: 4,
    S: 7,
    SS: 10,
  },
  startWave: 11, // 11웨이브부터 유지비 적용
};
