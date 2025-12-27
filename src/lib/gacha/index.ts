/**
 * 가챠 시스템 메인 익스포트
 */

// 타입
export * from "./types";

// RNG
export { SeededRNG, getGachaRNG, resetGachaRNG } from "./rng";

// 설정
export {
  RARITY_CONFIG,
  STAR_MULTIPLIERS,
  LEVEL_GROWTH,
  GACHA_CONSTANTS,
  STAR_UPGRADE_COSTS,
  checkRarityInvariants,
  getDrawProbability,
  getShardReward,
  getStatMultiplier,
  getStarMultiplier,
  getLevelMultiplier,
  type GradeConfig,
  type InvariantCheckResult,
} from "./config/rarityConfig";

// 데이터
export {
  HEROES,
  getHeroesByGrade,
  getHeroById,
  getHeroCountByGrade,
  checkHeroPoolInvariants,
} from "./data/heroes";
export { ITEMS, getItemsByType, getItemsByRarity, getItemById } from "./data/items";

// 스토어
export {
  useHeroStore,
  MAX_DEPLOYED_HEROES,
  type SkillActivation,
} from "./stores/heroStore";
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

// 어댑터 - 게임 통합
export {
  createSpendGold,
  applyDamageModifier,
  applyAttackSpeedModifier,
  applyRangeModifier,
  applyEnemySpeedModifier,
  applyGoldRewardModifier,
  applyMaintenanceCostModifier,
  calculateHeroMaintenance,
  processSkillEffect,
  processItemEffect,
  updateGachaSystems,
  onWaveStart,
  onWaveEnd,
  onGameReset,
  type GameStoreInterface,
} from "./adapters/gameAdapter";

// 어댑터 - 영웅 전투
export {
  processHeroAttacks,
  getDeployableHeroes,
  getHeroDeployCost,
  tryDeployHero,
  updateHeroCombat,
  resetHeroesForNewWave,
  cleanupHeroesOnGameOver,
  type HeroProjectile,
  type HeroAttackResult,
  type EnemyInfo,
} from "./adapters/heroAdapter";

// 유틸 - 모디파이어
export {
  calculateFinalMultiplier,
  groupModifiersByTarget,
  describeModifier,
  describeModifiers,
  compareModifiers,
} from "./utils/modifierCalculator";

// 유틸 - 스탯 계산
export {
  computeHeroStats,
  computeStatsForOwnedHero,
  previewStarUpgrade,
  formatStats,
  summarizeStats,
  validateComputedStats,
} from "./utils/statsCalculator";
