/**
 * 플레이어 영웅 시스템 익스포트
 */

// 타입
export type {
  HeroClass,
  SkillDefinition,
  SkillEffectType,
  HeroDefinition,
  PlayerHeroState,
  SkillVisualEffect,
  HeroProjectile,
  PendingSkillDamage,
  SkillLevelState,
  SkillLevels,
  SkillUpgradeResult,
  // 액션 시스템
  ActionType,
  BufferedAction,
  ActiveAction,
  ActionConfig,
  // 레벨 시스템
  LevelBonusStats,
  LevelUpResult,
  HeroLevelState,
} from "./types";

// 상수
export {
  MAX_LEVEL,
  MILESTONE_INTERVAL,
  CLASS_GROWTH_CONFIGS,
  ENEMY_EXP_TABLE,
} from "./types";

// 액션 설정
export { WARRIOR_ACTION_CONFIGS, ARCHER_ACTION_CONFIGS, MAGE_ACTION_CONFIGS } from "./types";

// 데이터
export {
  WARRIOR,
  ARCHER,
  MAGE,
  ALL_HEROES,
  getHeroByClass,
  getHeroById,
} from "./data";

// 스토어 & 스킬 레벨 유틸
export {
  usePlayerHeroStore,
  getSkillUpgradeCost,
  getSkillDamageIncrease,
  getSkillDamageMultiplier,
  getNextLevelInfo,
} from "./playerHeroStore";

// 레벨 시스템 유틸
export {
  getRequiredExp,
  getTotalExpForLevel,
  calculateLevelBonusStats,
  calculateStatChanges,
  processExpGain,
  getEnemyExp,
  debugLevelInfo,
  previewLevelStats,
} from "./levelSystem";
