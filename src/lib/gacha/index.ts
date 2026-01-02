/**
 * 가챠 시스템 메인 익스포트 (아이템/장비 전용)
 *
 * 영웅 카드 시스템 제거됨
 */

// 타입
export * from "./types";

// RNG
export { SeededRNG, getGachaRNG, resetGachaRNG } from "./rng";

// 설정
export {
  RARITY_CONFIG,
  GACHA_CONSTANTS,
  checkRarityInvariants,
  getDrawProbability,
  type GradeConfig,
  type InvariantCheckResult,
} from "./config/rarityConfig";

// 아이템 데이터
export { ITEMS, getItemsByType, getItemsByRarity, getItemById } from "./data/items";

// 스토어
export { useItemStore, type ItemUseResult } from "./stores/itemStore";
export {
  useModifierStore,
  useTowerDamageMultiplier,
  useTowerAttackSpeedMultiplier,
  useTowerRangeMultiplier,
  useEnemySpeedMultiplier,
  useGoldRewardMultiplier,
} from "./stores/modifierStore";

// 어댑터 - 게임 통합
export {
  createSpendGold,
  applyDamageModifier,
  applyAttackSpeedModifier,
  applyRangeModifier,
  applyEnemySpeedModifier,
  applyGoldRewardModifier,
  processItemEffect,
  updateGachaSystems,
  onWaveStart,
  onWaveEnd,
  onGameReset,
  type GameStoreInterface,
  // 하위 호환성 스텁 (제거된 시스템)
  applyMaintenanceCostModifier,
  calculateHeroMaintenance,
  updateHeroCombat,
  cleanupHeroesOnGameOver,
  useHeroStore,
  MAINTENANCE_CONFIG,
  type MaintenanceResult,
  type DeployedHero,
  type HeroProjectile,
} from "./adapters/gameAdapter";

// 유틸 - 모디파이어
export {
  calculateFinalMultiplier,
  groupModifiersByTarget,
  describeModifier,
  describeModifiers,
  compareModifiers,
} from "./utils/modifierCalculator";
