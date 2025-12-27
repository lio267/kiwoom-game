/**
 * 카드 어댑터 - 치트용
 *
 * 전략 카드 스토어와 치트 시스템 연결
 * 카드 지급, 레벨업, 장착 제어
 */

import { useCardStore } from "@/lib/strategy-cards/stores/cardStore";
import { STRATEGY_CARDS } from "@/lib/strategy-cards/data/cards";
import type { OwnedCard, EquippedCards } from "@/lib/strategy-cards/types";
import { MAX_EQUIP_SLOTS } from "@/lib/strategy-cards/types";

// ============================================
// 카드 목록 조회
// ============================================

export interface CardInfo {
  id: string;
  name: string;
  rarity: string;
  icon: string;
  description: string;
  owned: boolean;
  level?: number;
  shards?: number;
  equipped: boolean;
}

/**
 * 전체 카드 목록 (보유 여부 포함)
 */
export function listAllCards(): CardInfo[] {
  const state = useCardStore.getState();
  const { ownedCards, equippedCards } = state;

  return STRATEGY_CARDS.map((card) => {
    const owned = ownedCards.find((o) => o.cardId === card.id);
    return {
      id: card.id,
      name: card.name,
      rarity: card.rarity,
      icon: card.icon,
      description: card.description,
      owned: !!owned,
      level: owned?.level,
      shards: owned?.shards,
      equipped: equippedCards.includes(card.id),
    };
  });
}

/**
 * 보유 카드만
 */
export function getOwnedCards(): OwnedCard[] {
  return useCardStore.getState().ownedCards;
}

/**
 * 장착된 카드 ID 목록
 */
export function getEquippedCards(): EquippedCards {
  return useCardStore.getState().equippedCards;
}

// ============================================
// 카드 지급
// ============================================

/**
 * 카드 지급 (없으면 추가, 있으면 조각 추가)
 */
export function grantCard(cardId: string, shardsDelta: number = 0): boolean {
  const state = useCardStore.getState();
  const existingIdx = state.ownedCards.findIndex((c) => c.cardId === cardId);

  // 카드가 존재하는지 확인
  const cardDef = STRATEGY_CARDS.find((c) => c.id === cardId);
  if (!cardDef) {
    console.debug("[Cheat] grantCard: Card not found:", cardId);
    return false;
  }

  const newOwnedCards = [...state.ownedCards];

  if (existingIdx === -1) {
    // 새 카드 추가
    newOwnedCards.push({
      cardId,
      level: 1,
      shards: Math.max(0, shardsDelta),
    });
    console.debug("[Cheat] grantCard: New card granted:", cardId);
  } else {
    // 조각 추가
    newOwnedCards[existingIdx] = {
      ...newOwnedCards[existingIdx],
      shards: newOwnedCards[existingIdx].shards + shardsDelta,
    };
    console.debug("[Cheat] grantCard: Shards added:", cardId, shardsDelta);
  }

  useCardStore.setState({ ownedCards: newOwnedCards });
  return true;
}

/**
 * 조각 추가
 */
export function addShards(cardId: string, amount: number): boolean {
  const state = useCardStore.getState();
  const idx = state.ownedCards.findIndex((c) => c.cardId === cardId);

  if (idx === -1) {
    console.debug("[Cheat] addShards: Card not owned:", cardId);
    return false;
  }

  const newOwnedCards = [...state.ownedCards];
  newOwnedCards[idx] = {
    ...newOwnedCards[idx],
    shards: Math.max(0, newOwnedCards[idx].shards + amount),
  };

  useCardStore.setState({ ownedCards: newOwnedCards });
  return true;
}

// ============================================
// 카드 레벨 제어
// ============================================

/**
 * 카드 레벨 직접 설정
 */
export function setCardLevel(cardId: string, level: number): boolean {
  const state = useCardStore.getState();
  const idx = state.ownedCards.findIndex((c) => c.cardId === cardId);

  if (idx === -1) {
    console.debug("[Cheat] setCardLevel: Card not owned:", cardId);
    return false;
  }

  const clampedLevel = Math.max(1, Math.min(5, level));
  const newOwnedCards = [...state.ownedCards];
  newOwnedCards[idx] = {
    ...newOwnedCards[idx],
    level: clampedLevel,
  };

  useCardStore.setState({ ownedCards: newOwnedCards });
  console.debug("[Cheat] setCardLevel:", cardId, "->", clampedLevel);
  return true;
}

/**
 * 카드 레벨 +1
 */
export function levelUpCardCheat(cardId: string): boolean {
  const state = useCardStore.getState();
  const owned = state.ownedCards.find((c) => c.cardId === cardId);

  if (!owned) return false;
  if (owned.level >= 5) return false;

  return setCardLevel(cardId, owned.level + 1);
}

/**
 * 카드 최대 레벨로
 */
export function maxCardLevel(cardId: string): boolean {
  return setCardLevel(cardId, 5);
}

// ============================================
// 장착 제어
// ============================================

/**
 * 장착 슬롯 직접 설정
 */
export function setEquipped(cardIds: (string | null)[]): void {
  // 최대 5개 슬롯만
  const newEquipped = Array(MAX_EQUIP_SLOTS).fill(null) as EquippedCards;

  cardIds.slice(0, MAX_EQUIP_SLOTS).forEach((cardId, idx) => {
    if (cardId) {
      // 보유 카드인지 확인
      const owned = useCardStore.getState().ownedCards.find(
        (c) => c.cardId === cardId
      );
      if (owned) {
        newEquipped[idx] = cardId;
      }
    }
  });

  useCardStore.setState({ equippedCards: newEquipped });
  console.debug("[Cheat] setEquipped:", newEquipped);
}

/**
 * 전체 장착 해제
 */
export function clearEquipped(): void {
  const emptySlots = Array(MAX_EQUIP_SLOTS).fill(null) as EquippedCards;
  useCardStore.setState({ equippedCards: emptySlots });
  console.debug("[Cheat] clearEquipped");
}

/**
 * 모든 카드 지급 (치트)
 */
export function grantAllCards(): void {
  STRATEGY_CARDS.forEach((card) => {
    grantCard(card.id, 100); // 100 조각도 함께
  });
  console.debug("[Cheat] grantAllCards: All", STRATEGY_CARDS.length, "cards granted");
}

/**
 * 모든 카드 최대 레벨
 */
export function maxAllCardLevels(): void {
  const state = useCardStore.getState();
  const newOwnedCards = state.ownedCards.map((card) => ({
    ...card,
    level: 5,
    shards: card.shards + 500, // 추가 조각도 제공
  }));
  useCardStore.setState({ ownedCards: newOwnedCards });
  console.debug("[Cheat] maxAllCardLevels");
}

// ============================================
// 디버그 정보
// ============================================

export interface CardDebugState {
  totalCards: number;
  ownedCount: number;
  equippedCount: number;
  totalPulls: number;
  pullsSinceLastSS: number;
}

export function getCardDebugState(): CardDebugState {
  const state = useCardStore.getState();
  return {
    totalCards: STRATEGY_CARDS.length,
    ownedCount: state.ownedCards.length,
    equippedCount: state.equippedCards.filter((c) => c !== null).length,
    totalPulls: state.gachaState.totalPulls,
    pullsSinceLastSS: state.gachaState.pullsSinceLastSS,
  };
}
