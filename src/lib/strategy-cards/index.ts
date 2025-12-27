/**
 * 전략 카드 시스템 - 메인 익스포트
 */

// Types
export type {
  CardRarity,
  ModifierTarget,
  ModifierOperation,
  CardEffect,
  StrategyCardDef,
  OwnedCard,
  EquippedCards,
  PullResult,
  CardStoreState,
  ComputedModifiers,
} from "./types";

// Constants
export {
  MAX_EQUIP_SLOTS,
  RARITY_PROBABILITIES,
  PITY_CONFIG,
  PULL_COST,
  DUPLICATE_SHARDS,
  LEVEL_UP_SHARDS,
  RARITY_CONFIG,
  DEFAULT_MODIFIERS,
} from "./types";

// Card Data
export {
  STRATEGY_CARDS,
  getCardById,
  getCardsByRarity,
  getCardCountByRarity,
  TOTAL_CARD_COUNT,
} from "./data/cards";

// Store
export {
  useCardStore,
  getOwnedCardCount,
  getEquippedCardCount,
  getCurrentModifiers,
} from "./stores/cardStore";

// Effect Utils
export {
  getScaledEffectValue,
  computeActiveModifiers,
  computeTowerDamage,
  computeTowerFireRate,
  computeTowerRange,
  computeEnemySpeed,
  computeGoldReward,
  computeMaintenanceCost,
  computeStickmanDamage,
  computeStickmanHp,
  computeStickmanCooldown,
  computeCoreMaxHp,
  computeWaveGoldBonus,
  getModifierSummary,
} from "./utils/cardEffects";
