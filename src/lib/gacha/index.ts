/**
 * 가챠 시스템 메인 익스포트
 */

// 타입
export * from "./types";

// RNG
export { SeededRNG, getGachaRNG, resetGachaRNG } from "./rng";

// 데이터
export { HEROES, getHeroesByGrade, getHeroById } from "./data/heroes";
export { ITEMS, getItemsByType, getItemsByRarity, getItemById } from "./data/items";

// 스토어
export { useHeroStore, type SkillActivation } from "./stores/heroStore";
export { useItemStore, type ItemUseResult } from "./stores/itemStore";
export {
  useModifierStore,
  useTowerDamageMultiplier,
  useTowerAttackSpeedMultiplier,
  useTowerRangeMultiplier,
  useEnemySpeedMultiplier,
  useGoldRewardMultiplier,
  useMaintenanceCostMultiplier,
} from "./stores/modifierStore";

// 어댑터
export {
  createSpendGold,
  applyDamageModifier,
  applyAttackSpeedModifier,
  applyRangeModifier,
  applyEnemySpeedModifier,
  applyGoldRewardModifier,
  applyMaintenanceCostModifier,
  processSkillEffect,
  processItemEffect,
  updateGachaSystems,
  onWaveStart,
  onWaveEnd,
  onGameReset,
  type GameStoreInterface,
} from "./adapters/gameAdapter";

// 유틸
export {
  calculateFinalMultiplier,
  groupModifiersByTarget,
  describeModifier,
  describeModifiers,
  compareModifiers,
} from "./utils/modifierCalculator";
