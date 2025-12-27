/**
 * 카드 시스템 → 게임 연동 어댑터
 *
 * 카드 효과를 기존 modifierStore에 동기화
 */

import { useModifierStore } from "@/lib/gacha/stores/modifierStore";
import { useCardStore } from "../stores/cardStore";
import type { ComputedModifiers } from "../types";

// ============================================
// 카드 모디파이어 동기화
// ============================================

/**
 * 카드 모디파이어를 기존 modifierStore에 동기화
 * 이 함수를 게임 루프나 카드 장착 변경 시 호출
 */
export function syncCardModifiersToGame(): void {
  const cardMods = useCardStore.getState().getActiveModifiers();
  const modStore = useModifierStore.getState();

  // 기존 카드 모디파이어 제거
  modStore.clearModifiersBySource("strategy_card");

  // 새 모디파이어 추가
  if (cardMods.towerDamagePct !== 1) {
    modStore.addModifier(
      { target: "tower_damage", operation: "multiply", value: cardMods.towerDamagePct },
      "strategy_card"
    );
  }

  if (cardMods.towerAttackSpeedPct !== 1) {
    modStore.addModifier(
      { target: "tower_attack_speed", operation: "multiply", value: cardMods.towerAttackSpeedPct },
      "strategy_card"
    );
  }

  if (cardMods.towerRangePct !== 1) {
    modStore.addModifier(
      { target: "tower_range", operation: "multiply", value: cardMods.towerRangePct },
      "strategy_card"
    );
  }

  if (cardMods.goldRewardPct !== 1) {
    modStore.addModifier(
      { target: "gold_reward", operation: "multiply", value: cardMods.goldRewardPct },
      "strategy_card"
    );
  }

  if (cardMods.enemySpeedPct !== 1) {
    modStore.addModifier(
      { target: "enemy_speed", operation: "multiply", value: cardMods.enemySpeedPct },
      "strategy_card"
    );
  }

  if (cardMods.maintenanceCostPct !== 1) {
    modStore.addModifier(
      { target: "maintenance_cost", operation: "multiply", value: cardMods.maintenanceCostPct },
      "strategy_card"
    );
  }
}

/**
 * 현재 카드 모디파이어 직접 조회 (디버그용)
 */
export function getCardModifiers(): ComputedModifiers {
  return useCardStore.getState().getActiveModifiers();
}

/**
 * 카드 효과가 적용 중인지 확인
 */
export function hasActiveCardEffects(): boolean {
  const mods = useCardStore.getState().getActiveModifiers();
  return (
    mods.towerDamagePct !== 1 ||
    mods.towerAttackSpeedPct !== 1 ||
    mods.towerRangePct !== 1 ||
    mods.goldRewardPct !== 1 ||
    mods.enemySpeedPct !== 1 ||
    mods.maintenanceCostPct !== 1 ||
    mods.stickmanDamagePct !== 1 ||
    mods.stickmanHpPct !== 1
  );
}

/**
 * 카드 스토어 변경 구독 (자동 동기화용)
 */
export function subscribeToCardChanges(callback: () => void): () => void {
  return useCardStore.subscribe((state, prevState) => {
    // equippedCards 변경 감지
    if (state.equippedCards !== prevState.equippedCards) {
      syncCardModifiersToGame();
      callback();
    }
  });
}

// ============================================
// 디버그 출력
// ============================================

/**
 * 현재 모디파이어 상태를 콘솔에 출력 (개발용)
 */
export function debugLogModifiers(): void {
  const cardMods = useCardStore.getState().getActiveModifiers();
  const equippedCards = useCardStore.getState().equippedCards;

  console.debug("[Card Modifiers]", {
    equippedCards: equippedCards.filter(Boolean),
    towerDamagePct: cardMods.towerDamagePct,
    towerAttackSpeedPct: cardMods.towerAttackSpeedPct,
    towerRangePct: cardMods.towerRangePct,
    goldRewardPct: cardMods.goldRewardPct,
    enemySpeedPct: cardMods.enemySpeedPct,
    maintenanceCostPct: cardMods.maintenanceCostPct,
    stickmanDamagePct: cardMods.stickmanDamagePct,
    stickmanHpPct: cardMods.stickmanHpPct,
  });
}
