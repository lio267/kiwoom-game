/**
 * 스틱맨 스토어
 *
 * 스틱맨 유닛 상태 관리, 업그레이드, 전투 로직
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  StickmanStoreState,
  StickmanUnit,
  StickmanUpgradeLevel,
  StickmanConfig,
  StickmanFacing,
} from "../types";
import {
  STICKMAN_BASE_CONFIG,
  STICKMAN_UPGRADES,
  generateStickmanId,
  distance,
} from "../types";

// 애니메이션 설정
const ANIM_CONFIG = {
  walkFps: 10,   // 걷기 10fps
  attackFps: 12, // 공격 12fps
};

/**
 * 이동 방향에서 facing 계산 (뒤로 걷기 방지)
 * dx, dy: 이동 벡터
 */
function calculateFacing(dx: number, dy: number, currentFacing: StickmanFacing): StickmanFacing {
  // 이동 입력이 없으면 현재 facing 유지
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
    return currentFacing;
  }

  // 수평/수직 우선순위 결정
  if (Math.abs(dx) > Math.abs(dy)) {
    // 수평 이동 우선
    return dx > 0 ? "right" : "left";
  } else {
    // 수직 이동 우선
    return dy > 0 ? "down" : "up";
  }
}

// ============================================
// 외부 연동 타입
// ============================================

export interface Enemy {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
}

export interface Waypoint {
  x: number;
  y: number;
}

export interface StickmanModifiers {
  damagePct: number;
  hpPct: number;
  cooldownPct: number;
}

// ============================================
// 키보드 조작
// ============================================

export interface KeyboardInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

const initialKeyboardInput: KeyboardInput = {
  up: false,
  down: false,
  left: false,
  right: false,
};

// ============================================
// 스토어 액션
// ============================================

interface StickmanStoreActions {
  // 소환
  canSummon: () => boolean;
  summon: (waypoints: Waypoint[], modifiers?: StickmanModifiers) => boolean;

  // 업데이트 (게임 루프에서 호출)
  updateStickman: (
    deltaTime: number,
    currentTime: number,
    enemies: Enemy[],
    waypoints: Waypoint[],
    damageEnemy: (enemyId: string, damage: number) => void,
    canvasBounds?: { width: number; height: number }
  ) => void;

  // 스틱맨이 적에게 피해받음
  damageStickman: (damage: number, currentTime: number) => void;

  // 업그레이드
  canUpgrade: (gold: number) => { can: boolean; cost: number; nextLevel: number };
  upgrade: () => boolean;

  // 스탯 계산
  getComputedStats: (modifiers?: StickmanModifiers) => {
    hp: number;
    damage: number;
    cooldown: number;
  };

  // 상태 조회
  getStatus: () => "active" | "dead" | "cooldown" | "ready";
  getCooldownRemaining: () => number;

  // 키보드 조작
  setKeyboardInput: (input: Partial<KeyboardInput>) => void;
  toggleManualControl: () => void;
  isManualControlEnabled: () => boolean;

  // 초기화
  reset: () => void;
  resetForNewGame: () => void;
}

// ============================================
// 초기 상태
// ============================================

interface ExtendedStickmanState extends StickmanStoreState {
  manualControl: boolean;
  keyboardInput: KeyboardInput;
}

const initialState: ExtendedStickmanState = {
  activeStickman: null,
  upgradeLevel: 0,
  canSummonAt: 0,
  totalKills: 0,
  totalDamageDealt: 0,
  manualControl: true,  // 기본값: 키보드 조작 활성화
  keyboardInput: initialKeyboardInput,
};

// ============================================
// 스토어
// ============================================

export const useStickmanStore = create<ExtendedStickmanState & StickmanStoreActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ============================================
      // 소환
      // ============================================

      canSummon: () => {
        const { activeStickman, canSummonAt } = get();
        if (activeStickman && activeStickman.state !== "dead") {
          return false;
        }
        return Date.now() >= canSummonAt;
      },

      summon: (waypoints, modifiers) => {
        if (!get().canSummon() || waypoints.length === 0) {
          return false;
        }

        const { upgradeLevel } = get();
        const upgrade = STICKMAN_UPGRADES[upgradeLevel];
        const config = STICKMAN_BASE_CONFIG;

        // 모디파이어 적용
        const hpMod = modifiers?.hpPct ?? 1;
        const damageMod = modifiers?.damagePct ?? 1;

        const baseHp = config.baseHp + upgrade.hpBonus;
        const baseDamage = config.baseDamage + upgrade.damageBonus;

        const startPoint = waypoints[0];

        const stickman: StickmanUnit = {
          id: generateStickmanId(),
          x: startPoint.x,
          y: startPoint.y,
          state: "idle",
          facing: "right", // 기본 오른쪽 바라봄
          hp: Math.floor(baseHp * hpMod),
          maxHp: Math.floor(baseHp * hpMod),
          damage: Math.floor(baseDamage * damageMod),
          range: config.baseRange,
          attackSpeed: config.baseAttackSpeed,
          moveSpeed: config.baseMoveSpeed,
          targetEnemyId: null,
          lastAttackTime: 0,
          swingProgress: 0,
          isSwinging: false,
          waypointIndex: 1, // 다음 웨이포인트
          deathTime: null,
          animFrame: 0,
          animTimer: 0,
        };

        set({ activeStickman: stickman });
        return true;
      },

      // ============================================
      // 업데이트 (게임 루프)
      // ============================================

      updateStickman: (deltaTime, currentTime, enemies, waypoints, damageEnemy, canvasBounds) => {
        const { activeStickman, totalDamageDealt, totalKills, manualControl, keyboardInput } = get();
        if (!activeStickman || activeStickman.state === "dead") {
          return;
        }

        const config = STICKMAN_BASE_CONFIG;
        let stickman = { ...activeStickman };
        let newTotalDamage = totalDamageDealt;
        let newTotalKills = totalKills;

        // 1. 타겟 찾기 (범위 내 가장 가까운 적)
        let closestEnemy: Enemy | null = null;
        let closestDist = Infinity;

        for (const enemy of enemies) {
          const dist = distance(stickman.x, stickman.y, enemy.x, enemy.y);
          if (dist <= stickman.range && dist < closestDist) {
            closestDist = dist;
            closestEnemy = enemy;
          }
        }

        // 2. 상태 전환
        if (closestEnemy) {
          // 적 발견 → 공격 모드
          stickman.state = "attack";
          stickman.targetEnemyId = closestEnemy.id;

          // 적을 향해 facing 업데이트
          const enemyDx = closestEnemy.x - stickman.x;
          const enemyDy = closestEnemy.y - stickman.y;
          stickman.facing = calculateFacing(enemyDx, enemyDy, stickman.facing);

          // 공격 애니메이션 프레임 업데이트
          stickman.animTimer += deltaTime;
          const attackFrameTime = 1000 / ANIM_CONFIG.attackFps;
          if (stickman.animTimer >= attackFrameTime) {
            stickman.animTimer = 0;
            stickman.animFrame = stickman.animFrame >= 1 ? 0 : stickman.animFrame + 0.5;
          }

          // 3. 스윙 처리
          if (stickman.isSwinging) {
            // 스윙 진행
            const swingDelta = deltaTime / config.swingDuration;
            stickman.swingProgress = Math.min(1, stickman.swingProgress + swingDelta);

            // 데미지 적용 타이밍
            if (
              stickman.swingProgress >= config.damageApplyAt &&
              stickman.swingProgress - swingDelta < config.damageApplyAt
            ) {
              // 데미지 적용
              damageEnemy(closestEnemy.id, stickman.damage);
              newTotalDamage += stickman.damage;

              // 킬 체크 (적 HP가 0 이하가 될 것으로 예상)
              if (closestEnemy.hp <= stickman.damage) {
                newTotalKills += 1;
              }
            }

            // 스윙 완료
            if (stickman.swingProgress >= 1) {
              stickman.isSwinging = false;
              stickman.swingProgress = 0;
              stickman.lastAttackTime = currentTime;
            }
          } else {
            // 공격 쿨다운 체크
            if (currentTime - stickman.lastAttackTime >= stickman.attackSpeed) {
              // 새 스윙 시작
              stickman.isSwinging = true;
              stickman.swingProgress = 0;
              stickman.animFrame = 0;
              stickman.animTimer = 0;
            }
          }

          // 수동 조작 시에도 공격 중 이동 가능
          if (manualControl) {
            const { up, down, left, right } = keyboardInput;
            if (up || down || left || right) {
              const speed = (stickman.moveSpeed * deltaTime) / 1000;
              let dx = 0;
              let dy = 0;
              if (up) dy -= 1;
              if (down) dy += 1;
              if (left) dx -= 1;
              if (right) dx += 1;

              // 대각선 이동 시 속도 정규화
              if (dx !== 0 && dy !== 0) {
                const len = Math.sqrt(dx * dx + dy * dy);
                dx /= len;
                dy /= len;
              }

              stickman.x += dx * speed;
              stickman.y += dy * speed;

              // 캔버스 경계 체크
              if (canvasBounds) {
                stickman.x = Math.max(20, Math.min(canvasBounds.width - 20, stickman.x));
                stickman.y = Math.max(20, Math.min(canvasBounds.height - 20, stickman.y));
              }
            }
          }
        } else {
          // 적 없음
          stickman.targetEnemyId = null;
          stickman.isSwinging = false;
          stickman.swingProgress = 0;

          // 4. 이동 처리
          let isMoving = false;
          let moveDx = 0;
          let moveDy = 0;

          if (manualControl) {
            // 수동 조작 모드: 키보드 입력으로 이동
            const { up, down, left, right } = keyboardInput;
            if (up || down || left || right) {
              const speed = (stickman.moveSpeed * deltaTime) / 1000;
              let dx = 0;
              let dy = 0;
              if (up) dy -= 1;
              if (down) dy += 1;
              if (left) dx -= 1;
              if (right) dx += 1;

              // 대각선 이동 시 속도 정규화
              if (dx !== 0 && dy !== 0) {
                const len = Math.sqrt(dx * dx + dy * dy);
                dx /= len;
                dy /= len;
              }

              moveDx = dx;
              moveDy = dy;
              stickman.x += dx * speed;
              stickman.y += dy * speed;
              isMoving = true;

              // 캔버스 경계 체크
              if (canvasBounds) {
                stickman.x = Math.max(20, Math.min(canvasBounds.width - 20, stickman.x));
                stickman.y = Math.max(20, Math.min(canvasBounds.height - 20, stickman.y));
              }
            }
          } else if (stickman.waypointIndex < waypoints.length) {
            // 자동 모드: 웨이포인트 따라 이동
            const target = waypoints[stickman.waypointIndex];
            const dx = target.x - stickman.x;
            const dy = target.y - stickman.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 5) {
              // 웨이포인트 도착
              stickman.waypointIndex += 1;
            } else {
              // 이동
              const speed = (stickman.moveSpeed * deltaTime) / 1000;
              moveDx = dx / dist;
              moveDy = dy / dist;
              stickman.x += moveDx * speed;
              stickman.y += moveDy * speed;
              isMoving = true;
            }
          }

          // 상태 및 facing 업데이트
          if (isMoving) {
            stickman.state = "walk";
            // 이동 방향으로 facing 업데이트 (뒤로 걷기 방지)
            stickman.facing = calculateFacing(moveDx, moveDy, stickman.facing);

            // 걷기 애니메이션 프레임 업데이트
            stickman.animTimer += deltaTime;
            const walkFrameTime = 1000 / ANIM_CONFIG.walkFps;
            if (stickman.animTimer >= walkFrameTime) {
              stickman.animTimer = 0;
              stickman.animFrame = stickman.animFrame >= 1 ? 0 : stickman.animFrame + 0.5;
            }
          } else {
            // 입력 없으면 idle
            stickman.state = "idle";
            stickman.animFrame = 0;
            stickman.animTimer = 0;
          }
        }

        set({
          activeStickman: stickman,
          totalDamageDealt: newTotalDamage,
          totalKills: newTotalKills,
        });
      },

      // ============================================
      // 피해 받기
      // ============================================

      damageStickman: (damage, currentTime) => {
        const { activeStickman, upgradeLevel, canSummonAt } = get();
        if (!activeStickman || activeStickman.state === "dead") {
          return;
        }

        const newHp = activeStickman.hp - damage;

        if (newHp <= 0) {
          // 사망
          const config = STICKMAN_BASE_CONFIG;
          // 카드 모디파이어는 외부에서 적용
          const cooldown = config.summonCooldown;

          set({
            activeStickman: {
              ...activeStickman,
              hp: 0,
              state: "dead",
              deathTime: currentTime,
            },
            canSummonAt: currentTime + cooldown,
          });
        } else {
          set({
            activeStickman: {
              ...activeStickman,
              hp: newHp,
            },
          });
        }
      },

      // ============================================
      // 업그레이드
      // ============================================

      canUpgrade: (gold) => {
        const { upgradeLevel } = get();
        if (upgradeLevel >= 3) {
          return { can: false, cost: 0, nextLevel: 3 };
        }

        const nextLevel = (upgradeLevel + 1) as StickmanUpgradeLevel;
        const cost = STICKMAN_UPGRADES[nextLevel].cost;

        return {
          can: gold >= cost,
          cost,
          nextLevel,
        };
      },

      upgrade: () => {
        const { upgradeLevel } = get();
        if (upgradeLevel >= 3) return false;

        const nextLevel = (upgradeLevel + 1) as StickmanUpgradeLevel;
        set({ upgradeLevel: nextLevel });
        return true;
      },

      // ============================================
      // 스탯 계산
      // ============================================

      getComputedStats: (modifiers) => {
        const { upgradeLevel } = get();
        const upgrade = STICKMAN_UPGRADES[upgradeLevel];
        const config = STICKMAN_BASE_CONFIG;

        const hpMod = modifiers?.hpPct ?? 1;
        const damageMod = modifiers?.damagePct ?? 1;
        const cooldownMod = modifiers?.cooldownPct ?? 1;

        return {
          hp: Math.floor((config.baseHp + upgrade.hpBonus) * hpMod),
          damage: Math.floor((config.baseDamage + upgrade.damageBonus) * damageMod),
          cooldown: Math.floor(config.summonCooldown * cooldownMod),
        };
      },

      // ============================================
      // 상태 조회
      // ============================================

      getStatus: () => {
        const { activeStickman, canSummonAt } = get();

        if (activeStickman && activeStickman.state !== "dead") {
          return "active";
        }

        if (activeStickman?.state === "dead") {
          if (Date.now() < canSummonAt) {
            return "cooldown";
          }
        }

        if (Date.now() < canSummonAt) {
          return "cooldown";
        }

        return "ready";
      },

      getCooldownRemaining: () => {
        const { canSummonAt } = get();
        return Math.max(0, canSummonAt - Date.now());
      },

      // ============================================
      // 키보드 조작
      // ============================================

      setKeyboardInput: (input) => {
        set((state) => ({
          keyboardInput: { ...state.keyboardInput, ...input },
        }));
      },

      toggleManualControl: () => {
        set((state) => ({ manualControl: !state.manualControl }));
      },

      isManualControlEnabled: () => {
        return get().manualControl;
      },

      // ============================================
      // 초기화
      // ============================================

      reset: () => {
        set(initialState);
      },

      resetForNewGame: () => {
        set({
          activeStickman: null,
          canSummonAt: 0,
          // upgradeLevel, totalKills, totalDamageDealt 유지
        });
      },
    }),
    {
      name: "liv-defense:stickman",
      version: 1,
      partialize: (state) => ({
        upgradeLevel: state.upgradeLevel,
        totalKills: state.totalKills,
        totalDamageDealt: state.totalDamageDealt,
      }),
    }
  )
);

// ============================================
// 유틸리티 함수
// ============================================

/**
 * 외부에서 스틱맨 상태 조회
 */
export function getStickmanState() {
  return useStickmanStore.getState();
}

/**
 * 외부에서 스틱맨 업데이트 호출
 */
export function updateStickmanCombat(
  deltaTime: number,
  currentTime: number,
  enemies: Enemy[],
  waypoints: Waypoint[],
  damageEnemy: (enemyId: string, damage: number) => void,
  canvasBounds?: { width: number; height: number }
) {
  useStickmanStore.getState().updateStickman(
    deltaTime,
    currentTime,
    enemies,
    waypoints,
    damageEnemy,
    canvasBounds
  );
}

/**
 * 키보드 입력 설정
 */
export function setStickmanKeyboardInput(input: Partial<KeyboardInput>) {
  useStickmanStore.getState().setKeyboardInput(input);
}

/**
 * 수동 조작 모드 토글
 */
export function toggleStickmanManualControl() {
  useStickmanStore.getState().toggleManualControl();
}

/**
 * 적이 스틱맨에게 데미지 주기
 */
export function damageStickmanFromEnemy(damage: number) {
  useStickmanStore.getState().damageStickman(damage, Date.now());
}
