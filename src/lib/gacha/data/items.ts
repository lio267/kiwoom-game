/**
 * 아이템 데이터 정의
 * 소모품 6개 + 장비 6개 = 총 12개
 */

import type { ItemDefinition, ItemType, ItemRarity } from "../types";

export const ITEMS: ItemDefinition[] = [
  // ============================================
  // 소모품 (Consumables)
  // ============================================
  {
    id: "health_potion",
    name: "회복 물약",
    type: "consumable",
    rarity: "common",
    description: "즉시 코어 HP를 2 회복합니다.",
    icon: "🧪",
    effect: { type: "instant_heal", value: 2 },
    price: 50,
  },
  {
    id: "gold_boost_scroll",
    name: "황금 두루마리",
    type: "consumable",
    rarity: "uncommon",
    description: "30초간 골드 획득량이 50% 증가합니다.",
    icon: "📜",
    effect: {
      type: "temp_boost",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.5 }],
      duration: 30,
    },
    price: 80,
  },
  {
    id: "damage_elixir",
    name: "공격력 엘릭서",
    type: "consumable",
    rarity: "uncommon",
    description: "20초간 타워 공격력이 30% 증가합니다.",
    icon: "⚗️",
    effect: {
      type: "temp_boost",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.3 }],
      duration: 20,
    },
    price: 100,
  },
  {
    id: "freeze_bomb",
    name: "얼음 폭탄",
    type: "consumable",
    rarity: "rare",
    description: "15초간 모든 적의 이동속도가 50% 감소합니다.",
    icon: "❄️",
    effect: {
      type: "temp_boost",
      modifiers: [{ target: "enemy_speed", operation: "multiply", value: 0.5 }],
      duration: 15,
    },
    price: 150,
  },
  {
    id: "mega_heal",
    name: "대형 회복약",
    type: "consumable",
    rarity: "rare",
    description: "즉시 코어 HP를 5 회복합니다.",
    icon: "💊",
    effect: { type: "instant_heal", value: 5 },
    price: 200,
  },
  {
    id: "gold_chest",
    name: "황금 상자",
    type: "consumable",
    rarity: "epic",
    description: "즉시 100 골드를 획득합니다.",
    icon: "📦",
    effect: { type: "instant_gold", value: 100 },
    price: 80, // 손해 보는 가격이지만 즉시 골드 확보용
  },

  // ============================================
  // 장비 (Equipment) - 최대 3개 장착 가능
  // ============================================
  {
    id: "power_ring",
    name: "힘의 반지",
    type: "equipment",
    rarity: "common",
    description: "타워 공격력 5% 증가",
    icon: "💍",
    effect: {
      type: "modifier",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.05 }],
    },
    price: 150,
  },
  {
    id: "swift_boots",
    name: "신속의 장화",
    type: "equipment",
    rarity: "common",
    description: "타워 공격속도 5% 증가",
    icon: "👢",
    effect: {
      type: "modifier",
      modifiers: [
        { target: "tower_attack_speed", operation: "multiply", value: 1.05 },
      ],
    },
    price: 150,
  },
  {
    id: "golden_amulet",
    name: "황금 부적",
    type: "equipment",
    rarity: "uncommon",
    description: "골드 획득량 10% 증가",
    icon: "🏅",
    effect: {
      type: "modifier",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.1 }],
    },
    price: 250,
  },
  {
    id: "efficiency_gem",
    name: "효율의 보석",
    type: "equipment",
    rarity: "uncommon",
    description: "코어 HP 재생 10% 증가",
    icon: "💎",
    effect: {
      type: "modifier",
      modifiers: [
        { target: "core_hp_regen", operation: "multiply", value: 1.1 },
      ],
    },
    price: 250,
  },
  {
    id: "sniper_scope",
    name: "저격 스코프",
    type: "equipment",
    rarity: "rare",
    description: "타워 사거리 15% 증가",
    icon: "🔭",
    effect: {
      type: "modifier",
      modifiers: [{ target: "tower_range", operation: "multiply", value: 1.15 }],
    },
    price: 400,
  },
  {
    id: "war_banner",
    name: "전쟁의 깃발",
    type: "equipment",
    rarity: "epic",
    description: "타워 공격력 15%, 공격속도 10% 증가",
    icon: "🚩",
    effect: {
      type: "modifier",
      modifiers: [
        { target: "tower_damage", operation: "multiply", value: 1.15 },
        { target: "tower_attack_speed", operation: "multiply", value: 1.1 },
      ],
    },
    price: 600,
  },
];

// 타입별 아이템 필터링
export function getItemsByType(type: ItemType): ItemDefinition[] {
  return ITEMS.filter((i) => i.type === type);
}

// 희귀도별 아이템 필터링
export function getItemsByRarity(rarity: ItemRarity): ItemDefinition[] {
  return ITEMS.filter((i) => i.rarity === rarity);
}

// ID로 아이템 찾기
export function getItemById(id: string): ItemDefinition | undefined {
  return ITEMS.find((i) => i.id === id);
}
