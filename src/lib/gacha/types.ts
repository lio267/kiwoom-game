/**
 * 가챠 시스템 타입 정의 (아이템/장비 전용)
 *
 * 영웅 카드 시스템, 유지비 시스템 제거됨
 */

// ============================================
// 등급 타입 (카드/장비용)
// ============================================

export type HeroGrade = "C" | "B" | "A" | "S" | "SS";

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
