/**
 * 전략 카드 데이터
 *
 * 총 18장의 전략 카드 정의
 * 각 등급별 분포: SS(2), S(3), A(4), B(4), C(5)
 */

import type { StrategyCardDef } from "../types";

export const STRATEGY_CARDS: StrategyCardDef[] = [
  // ============================================
  // SS 등급 (2장) - 게임 체인저
  // ============================================
  {
    id: "ss-value-master",
    name: "가치 투자의 대가",
    rarity: "SS",
    icon: "📈",
    description: "타워 공격력 +30%, 골드 보상 +25%",
    effects: [
      { target: "tower_damage", operation: "multiply", value: 1.3, levelScaling: 0.05 },
      { target: "gold_reward", operation: "multiply", value: 1.25, levelScaling: 0.05 },
    ],
    flavorText: "복리의 마법을 믿어라",
  },
  {
    id: "ss-risk-sovereign",
    name: "리스크의 지배자",
    rarity: "SS",
    icon: "👑",
    description: "적 이동속도 -25%, 플레이어 스킬 쿨다운 -30%",
    effects: [
      { target: "enemy_speed", operation: "multiply", value: 0.75, levelScaling: -0.03 },
      { target: "player_cooldown", operation: "multiply", value: 0.7, levelScaling: -0.05 },
    ],
    flavorText: "리스크를 통제하는 자가 시장을 통제한다",
  },

  // ============================================
  // S 등급 (3장) - 강력한 특화
  // ============================================
  {
    id: "s-tower-fortress",
    name: "철벽 방어선",
    rarity: "S",
    icon: "🏰",
    description: "타워 공격력 +20%, 타워 사거리 +15%",
    effects: [
      { target: "tower_damage", operation: "multiply", value: 1.2, levelScaling: 0.04 },
      { target: "tower_range", operation: "multiply", value: 1.15, levelScaling: 0.03 },
    ],
    flavorText: "견고한 기반이 승리의 열쇠",
  },
  {
    id: "s-hero-legend",
    name: "전설의 영웅",
    rarity: "S",
    icon: "⚔️",
    description: "플레이어 공격력 +35%, 플레이어 체력 +25%",
    effects: [
      { target: "player_damage", operation: "multiply", value: 1.35, levelScaling: 0.06 },
      { target: "player_hp", operation: "multiply", value: 1.25, levelScaling: 0.05 },
    ],
    flavorText: "진정한 전사는 무기가 아닌 의지로 싸운다",
  },
  {
    id: "s-gold-rush",
    name: "골드 러시",
    rarity: "S",
    icon: "💰",
    description: "골드 보상 +35%, 웨이브 보너스 +15",
    effects: [
      { target: "gold_reward", operation: "multiply", value: 1.35, levelScaling: 0.06 },
      { target: "wave_gold_bonus", operation: "add", value: 15, levelScaling: 3 },
    ],
    flavorText: "돈이 돈을 번다",
  },

  // ============================================
  // A 등급 (4장) - 유용한 효과
  // ============================================
  {
    id: "a-rapid-fire",
    name: "속사포",
    rarity: "A",
    icon: "🔥",
    description: "타워 공격속도 +20%",
    effects: [
      { target: "tower_attack_speed", operation: "multiply", value: 1.2, levelScaling: 0.04 },
    ],
    flavorText: "빠른 판단, 빠른 실행",
  },
  {
    id: "a-long-range",
    name: "원거리 사격",
    rarity: "A",
    icon: "🎯",
    description: "타워 사거리 +25%",
    effects: [
      { target: "tower_range", operation: "multiply", value: 1.25, levelScaling: 0.05 },
    ],
    flavorText: "먼저 보는 자가 먼저 친다",
  },
  {
    id: "a-slow-field",
    name: "지연 전술",
    rarity: "A",
    icon: "🕐",
    description: "적 이동속도 -15%",
    effects: [
      { target: "enemy_speed", operation: "multiply", value: 0.85, levelScaling: -0.03 },
    ],
    flavorText: "시간은 우리 편이다",
  },
  {
    id: "a-core-shield",
    name: "핵심 보호막",
    rarity: "A",
    icon: "🛡️",
    description: "코어 최대 체력 +5",
    effects: [
      { target: "core_max_hp", operation: "add", value: 5, levelScaling: 1 },
    ],
    flavorText: "원금을 지키는 것이 첫 번째 원칙",
  },

  // ============================================
  // B 등급 (4장) - 기본 효과
  // ============================================
  {
    id: "b-power-boost",
    name: "화력 증강",
    rarity: "B",
    icon: "💪",
    description: "타워 공격력 +12%",
    effects: [
      { target: "tower_damage", operation: "multiply", value: 1.12, levelScaling: 0.02 },
    ],
    flavorText: "작은 차이가 큰 결과를 만든다",
  },
  {
    id: "b-swift-recovery",
    name: "빠른 회복",
    rarity: "B",
    icon: "✂️",
    description: "플레이어 스킬 쿨다운 -15%",
    effects: [
      { target: "player_cooldown", operation: "multiply", value: 0.85, levelScaling: -0.03 },
    ],
    flavorText: "아낀 시간이 번 시간이다",
  },
  {
    id: "b-hero-power",
    name: "영웅의 힘",
    rarity: "B",
    icon: "🗡️",
    description: "플레이어 공격력 +15%",
    effects: [
      { target: "player_damage", operation: "multiply", value: 1.15, levelScaling: 0.03 },
    ],
    flavorText: "힘은 의지에서 나온다",
  },
  {
    id: "b-hero-vitality",
    name: "영웅의 생명력",
    rarity: "B",
    icon: "⚡",
    description: "플레이어 체력 +15%",
    effects: [
      { target: "player_hp", operation: "multiply", value: 1.15, levelScaling: 0.03 },
    ],
    flavorText: "준비된 자에게 기회가 온다",
  },

  // ============================================
  // C 등급 (5장) - 소소한 효과
  // ============================================
  {
    id: "c-minor-damage",
    name: "기본 강화",
    rarity: "C",
    icon: "📌",
    description: "타워 공격력 +5%",
    effects: [
      { target: "tower_damage", operation: "multiply", value: 1.05, levelScaling: 0.01 },
    ],
    flavorText: "기본에 충실하라",
  },
  {
    id: "c-minor-gold",
    name: "짠돌이",
    rarity: "C",
    icon: "🪙",
    description: "골드 보상 +8%",
    effects: [
      { target: "gold_reward", operation: "multiply", value: 1.08, levelScaling: 0.02 },
    ],
    flavorText: "티끌 모아 태산",
  },
  {
    id: "c-minor-speed",
    name: "빠른 손",
    rarity: "C",
    icon: "👋",
    description: "타워 공격속도 +5%",
    effects: [
      { target: "tower_attack_speed", operation: "multiply", value: 1.05, levelScaling: 0.01 },
    ],
    flavorText: "손이 빨라야 입이 달다",
  },
  {
    id: "c-minor-range",
    name: "확장 시야",
    rarity: "C",
    icon: "👁️",
    description: "타워 사거리 +8%",
    effects: [
      { target: "tower_range", operation: "multiply", value: 1.08, levelScaling: 0.02 },
    ],
    flavorText: "넓게 보면 기회가 보인다",
  },
  {
    id: "c-minor-slow",
    name: "발목 잡기",
    rarity: "C",
    icon: "🦶",
    description: "적 이동속도 -5%",
    effects: [
      { target: "enemy_speed", operation: "multiply", value: 0.95, levelScaling: -0.01 },
    ],
    flavorText: "천천히, 하지만 확실하게",
  },
];

// ============================================
// 유틸리티 함수
// ============================================

/** 카드 ID로 카드 정의 찾기 */
export function getCardById(cardId: string): StrategyCardDef | undefined {
  return STRATEGY_CARDS.find((c) => c.id === cardId);
}

/** 등급별 카드 필터 */
export function getCardsByRarity(rarity: string): StrategyCardDef[] {
  return STRATEGY_CARDS.filter((c) => c.rarity === rarity);
}

/** 등급별 카드 수 */
export function getCardCountByRarity(): Record<string, number> {
  return STRATEGY_CARDS.reduce(
    (acc, card) => {
      acc[card.rarity] = (acc[card.rarity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
}

/** 전체 카드 수 */
export const TOTAL_CARD_COUNT = STRATEGY_CARDS.length;
