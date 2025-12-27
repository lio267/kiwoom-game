/**
 * 게임 어댑터 - 치트용
 *
 * 게임 스토어와 치트 시스템 연결
 * gold, hp, wave 등 게임 자원 제어
 */

import { useGameStore } from "@/app/practice/store/useGameStore";

// ============================================
// 골드 제어
// ============================================

export function getGold(): number {
  return useGameStore.getState().gold;
}

export function setGold(value: number): void {
  useGameStore.getState().setGold(Math.max(0, Math.floor(value)));
}

export function addGold(delta: number): void {
  const current = getGold();
  setGold(current + delta);
}

export function spendGold(cost: number): boolean {
  const current = getGold();
  if (current < cost) return false;
  setGold(current - cost);
  return true;
}

// ============================================
// HP 제어
// ============================================

export function getHp(): { current: number; max: number } {
  const state = useGameStore.getState();
  return {
    current: state.coreHp,
    max: state.maxCoreHp,
  };
}

export function setHp(current: number, max?: number): void {
  const store = useGameStore.getState();

  // max를 먼저 설정해야 current 제한이 올바르게 동작
  if (max !== undefined && max > 0) {
    useGameStore.setState({ maxCoreHp: max });
  }

  const actualMax = max ?? store.maxCoreHp;
  const clampedCurrent = Math.max(0, Math.min(current, actualMax));
  useGameStore.setState({ coreHp: clampedCurrent });
}

export function healHp(amount: number): void {
  const { current, max } = getHp();
  setHp(Math.min(current + amount, max));
}

export function damageHp(amount: number): void {
  const { current } = getHp();
  setHp(Math.max(0, current - amount));
}

export function setMaxHp(max: number): void {
  const { current } = getHp();
  useGameStore.setState({ maxCoreHp: max });
  // current가 max를 초과하면 조정
  if (current > max) {
    useGameStore.setState({ coreHp: max });
  }
}

// ============================================
// 웨이브 제어
// ============================================

export function getWave(): number {
  return useGameStore.getState().wave;
}

export function setWave(wave: number): void {
  const clampedWave = Math.max(0, Math.floor(wave));
  useGameStore.setState({ wave: clampedWave });
}

export function getPhase(): string {
  return useGameStore.getState().phase;
}

/**
 * 현재 웨이브 즉시 클리어
 * 모든 적 제거, 보상 지급, prep 페이즈로 전환
 */
export function endWaveNow(): void {
  const state = useGameStore.getState();

  if (state.phase !== "combat") {
    console.debug("[Cheat] endWaveNow: Not in combat phase");
    return;
  }

  // 남은 적 처치 보상 계산
  const enemyRewards = state.enemies.reduce((sum, e) => sum + e.goldReward, 0);

  // 웨이브 클리어 보너스
  const waveBonus = Math.floor(15 * (state.currentWaveInfo?.goldModifier || 1));

  useGameStore.setState({
    phase: "prep",
    enemies: [],
    projectiles: [],
    enemiesToSpawn: 0,
    gold: state.gold + enemyRewards + waveBonus,
    prepTimeLeft: 20,
    prepStartTime: performance.now(),
  });

  console.debug("[Cheat] Wave ended:", {
    enemyRewards,
    waveBonus,
    totalReward: enemyRewards + waveBonus,
  });
}

/**
 * 다음 웨이브 즉시 시작
 */
export function startNextWaveNow(): void {
  const state = useGameStore.getState();

  if (state.phase !== "prep") {
    console.debug("[Cheat] startNextWaveNow: Not in prep phase");
    return;
  }

  state.startWave();
  console.debug("[Cheat] Next wave started:", state.wave + 1);
}

// ============================================
// 게임 상태 조회
// ============================================

export interface GameDebugState {
  phase: string;
  wave: number;
  gold: number;
  coreHp: number;
  maxCoreHp: number;
  enemyCount: number;
  towerCount: number;
  projectileCount: number;
  enemiesToSpawn: number;
  prepTimeLeft: number;
}

export function getGameDebugState(): GameDebugState {
  const state = useGameStore.getState();
  return {
    phase: state.phase,
    wave: state.wave,
    gold: state.gold,
    coreHp: state.coreHp,
    maxCoreHp: state.maxCoreHp,
    enemyCount: state.enemies.length,
    towerCount: state.towerSlots.filter((s) => s.tower !== null).length,
    projectileCount: state.projectiles.length,
    enemiesToSpawn: state.enemiesToSpawn,
    prepTimeLeft: Math.floor(state.prepTimeLeft),
  };
}

// ============================================
// 유지비 관련
// ============================================

export function getMaintenanceCost(): number {
  return useGameStore.getState().getTotalMaintenance();
}

export function getMaintenanceHistory() {
  return useGameStore.getState().maintenanceHistory;
}
