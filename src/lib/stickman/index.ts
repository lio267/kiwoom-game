/**
 * 스틱맨 시스템 - 메인 익스포트
 */

// Types
export type {
  StickmanState,
  StickmanFacing,
  StickmanUpgradeLevel,
  StickmanUnit,
  StickmanConfig,
  StickmanUpgrade,
  StickmanStoreState,
  StickmanRenderParams,
} from "./types";

// Constants
export {
  STICKMAN_BASE_CONFIG,
  STICKMAN_UPGRADES,
  swingProgressToAngle,
  distance,
  generateStickmanId,
} from "./types";

// Store
export {
  useStickmanStore,
  getStickmanState,
  updateStickmanCombat,
  damageStickmanFromEnemy,
  setStickmanKeyboardInput,
  toggleStickmanManualControl,
} from "./stores/stickmanStore";

export type {
  Enemy as StickmanEnemy,
  Waypoint as StickmanWaypoint,
  StickmanModifiers,
  KeyboardInput,
} from "./stores/stickmanStore";

// Renderer
export {
  drawStickman,
  drawSwingTrail,
  drawDeathEffect,
  getStickmanRenderParams,
} from "./render/canvasRenderer";
