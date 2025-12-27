/**
 * 스틱맨 어댑터 - 치트용
 *
 * 스틱맨 스토어와 치트 시스템 연결
 * 소환, 업그레이드, 상태 제어
 */

import { useStickmanStore } from "@/lib/stickman/stores/stickmanStore";
import { STICKMAN_UPGRADES, STICKMAN_BASE_CONFIG } from "@/lib/stickman/types";
import type { StickmanUpgradeLevel } from "@/lib/stickman/types";
import { useGameStore } from "@/app/practice/store/useGameStore";

// ============================================
// 소환 제어
// ============================================

/**
 * 즉시 소환 (쿨다운 무시)
 */
export function summonNow(): boolean {
  const stickmanState = useStickmanStore.getState();
  const gameState = useGameStore.getState();

  // 이미 활성 상태면 소환 불가
  if (stickmanState.activeStickman?.state !== "dead" && stickmanState.activeStickman !== null) {
    console.debug("[Cheat] summonNow: Already active");
    return false;
  }

  // 웨이포인트가 없으면 소환 불가
  if (gameState.waypoints.length === 0) {
    console.debug("[Cheat] summonNow: No waypoints");
    return false;
  }

  // 쿨다운 초기화 후 소환
  useStickmanStore.setState({ canSummonAt: 0 });
  const success = stickmanState.summon(gameState.waypoints);

  console.debug("[Cheat] summonNow:", success ? "Success" : "Failed");
  return success;
}

/**
 * 즉시 사망 처리
 */
export function killNow(): void {
  const state = useStickmanStore.getState();

  if (!state.activeStickman || state.activeStickman.state === "dead") {
    console.debug("[Cheat] killNow: No active stickman");
    return;
  }

  useStickmanStore.setState({
    activeStickman: {
      ...state.activeStickman,
      hp: 0,
      state: "dead",
      deathTime: Date.now(),
    },
    canSummonAt: Date.now() + STICKMAN_BASE_CONFIG.summonCooldown,
  });

  console.debug("[Cheat] killNow: Stickman killed");
}

/**
 * 쿨다운 초기화
 */
export function resetCooldown(): void {
  useStickmanStore.setState({ canSummonAt: 0 });
  console.debug("[Cheat] resetCooldown");
}

// ============================================
// 업그레이드 제어
// ============================================

/**
 * 업그레이드 레벨 직접 설정
 */
export function setUpgradeLevel(level: StickmanUpgradeLevel): void {
  const clampedLevel = Math.max(0, Math.min(3, level)) as StickmanUpgradeLevel;
  useStickmanStore.setState({ upgradeLevel: clampedLevel });
  console.debug("[Cheat] setUpgradeLevel:", clampedLevel);
}

/**
 * 업그레이드 레벨 +1
 */
export function upgradeAttack(): boolean {
  const state = useStickmanStore.getState();
  if (state.upgradeLevel >= 3) return false;

  const nextLevel = (state.upgradeLevel + 1) as StickmanUpgradeLevel;
  setUpgradeLevel(nextLevel);
  return true;
}

/**
 * 최대 레벨로 업그레이드
 */
export function maxUpgrade(): void {
  setUpgradeLevel(3);
}

/**
 * 현재 업그레이드 정보
 */
export function getUpgradeInfo() {
  const state = useStickmanStore.getState();
  const currentUpgrade = STICKMAN_UPGRADES[state.upgradeLevel];
  const nextUpgrade = state.upgradeLevel < 3 ? STICKMAN_UPGRADES[(state.upgradeLevel + 1) as StickmanUpgradeLevel] : null;

  return {
    level: state.upgradeLevel,
    current: currentUpgrade,
    next: nextUpgrade,
    isMax: state.upgradeLevel >= 3,
  };
}

// ============================================
// 상태 조회
// ============================================

export interface StickmanDebugState {
  hasActive: boolean;
  state: string | null;
  hp: number | null;
  maxHp: number | null;
  damage: number | null;
  x: number | null;
  y: number | null;
  waypointIndex: number | null;
  targetEnemyId: string | null;
  isSwinging: boolean;
  swingProgress: number | null;
  upgradeLevel: number;
  upgradeName: string;
  canSummonAt: number;
  cooldownRemaining: number;
  totalKills: number;
  totalDamageDealt: number;
}

export function getStickmanDebugState(): StickmanDebugState {
  const state = useStickmanStore.getState();
  const active = state.activeStickman;
  const upgrade = STICKMAN_UPGRADES[state.upgradeLevel];

  return {
    hasActive: !!active && active.state !== "dead",
    state: active?.state ?? null,
    hp: active?.hp ?? null,
    maxHp: active?.maxHp ?? null,
    damage: active?.damage ?? null,
    x: active ? Math.floor(active.x) : null,
    y: active ? Math.floor(active.y) : null,
    waypointIndex: active?.waypointIndex ?? null,
    targetEnemyId: active?.targetEnemyId ?? null,
    isSwinging: active?.isSwinging ?? false,
    swingProgress: active?.swingProgress ?? null,
    upgradeLevel: state.upgradeLevel,
    upgradeName: upgrade.name,
    canSummonAt: state.canSummonAt,
    cooldownRemaining: state.getCooldownRemaining(),
    totalKills: state.totalKills,
    totalDamageDealt: state.totalDamageDealt,
  };
}

/**
 * 스틱맨 상태 문자열
 */
export function getStickmanStatus(): "active" | "dead" | "cooldown" | "ready" {
  return useStickmanStore.getState().getStatus();
}

// ============================================
// 스탯 직접 변경 (활성 스틱맨)
// ============================================

/**
 * 활성 스틱맨 HP 설정
 */
export function setActiveHp(hp: number): void {
  const state = useStickmanStore.getState();
  if (!state.activeStickman || state.activeStickman.state === "dead") return;

  const clampedHp = Math.max(1, Math.min(hp, state.activeStickman.maxHp));
  useStickmanStore.setState({
    activeStickman: {
      ...state.activeStickman,
      hp: clampedHp,
    },
  });
}

/**
 * 활성 스틱맨 체력 완전 회복
 */
export function healActive(): void {
  const state = useStickmanStore.getState();
  if (!state.activeStickman || state.activeStickman.state === "dead") return;

  useStickmanStore.setState({
    activeStickman: {
      ...state.activeStickman,
      hp: state.activeStickman.maxHp,
    },
  });
  console.debug("[Cheat] healActive: Full HP restored");
}

/**
 * 활성 스틱맨 데미지 설정
 */
export function setActiveDamage(damage: number): void {
  const state = useStickmanStore.getState();
  if (!state.activeStickman || state.activeStickman.state === "dead") return;

  useStickmanStore.setState({
    activeStickman: {
      ...state.activeStickman,
      damage: Math.max(1, damage),
    },
  });
}

// ============================================
// 통계 초기화
// ============================================

export function resetStats(): void {
  useStickmanStore.setState({
    totalKills: 0,
    totalDamageDealt: 0,
  });
  console.debug("[Cheat] resetStats: Stickman stats reset");
}
