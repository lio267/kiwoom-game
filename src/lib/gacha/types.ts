/**
 * 가챠 시스템 타입 정의
 */

// ============================================
// 영웅 관련 타입
// ============================================

export type HeroGrade = "C" | "B" | "A" | "S" | "SS";

export interface HeroDefinition {
  id: string;
  name: string;
  grade: HeroGrade;
  description: string;
  passiveSkill: PassiveSkill;
  activeSkill: ActiveSkill;
  icon: string; // 이모지 또는 아이콘 경로
}

export interface OwnedHero {
  heroId: string;
  stars: number; // 1~5
  shards: number; // 중복 시 획득하는 조각
  level: number; // 추후 확장용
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
// 등급별 상수
// ============================================

export const GRADE_PROBABILITIES: Record<HeroGrade, number> = {
  C: 0.5,
  B: 0.3,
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
