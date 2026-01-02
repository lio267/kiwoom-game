/**
 * 플레이어 영웅 스토어
 *
 * 영웅 선택, 이동, 공격, 스킬 관리
 */

import { create } from "zustand";
import type {
  HeroClass,
  PlayerHeroState,
  SkillVisualEffect,
  HeroProjectile,
  PendingSkillDamage,
  SkillLevels,
  SkillUpgradeResult,
  ActionType,
  BufferedAction,
  ActiveAction,
  LevelUpResult,
  LevelBonusStats,
} from "./types";
import { WARRIOR_ACTION_CONFIGS, ARCHER_ACTION_CONFIGS, MAGE_ACTION_CONFIGS } from "./types";
import { getHeroByClass } from "./data";
import {
  getRequiredExp,
  processExpGain,
  calculateLevelBonusStats,
  getEnemyExp,
} from "./levelSystem";

// ============================================
// 스킬 레벨 시스템 상수 및 유틸리티
// ============================================

/** 초기 스킬 레벨 상태 */
const INITIAL_SKILL_LEVELS: SkillLevels = {
  Q: { level: 1, totalInvested: 0 },
  W: { level: 1, totalInvested: 0 },
  E: { level: 1, totalInvested: 0 },
};

/** 스킬 업그레이드 비용 계산 (티어별 차등) */
export function getSkillUpgradeCost(currentLevel: number): number {
  if (currentLevel < 10) return 10000;
  if (currentLevel < 20) return 20000;
  return 30000;
}

/**
 * 레벨업 시 데미지 증가량 계산 (골드에 비례)
 * - 1000G당 1% 데미지 증가 (동일 효율)
 * - Tier 1 (10k): +10%
 * - Tier 2 (20k): +20% (비용 2배 = 효과 2배)
 * - Tier 3 (30k): +30% (비용 3배 = 효과 3배)
 */
export function getSkillDamageIncrease(currentLevel: number, baseDamage: number): number {
  const baseIncrease = baseDamage * 0.1; // 10% 기준

  if (currentLevel < 10) {
    // Tier 1: 10k gold → +10%
    return baseIncrease;
  } else if (currentLevel < 20) {
    // Tier 2: 20k gold → +20% (2배 비용 = 2배 효과)
    return baseIncrease * 2;
  } else {
    // Tier 3: 30k gold → +30% (3배 비용 = 3배 효과)
    return baseIncrease * 3;
  }
}

/**
 * 스킬 레벨에 따른 데미지 배율 계산 (골드에 비례)
 * - 모든 티어에서 1000G당 1% 데미지 증가 (동일 효율)
 * - Tier 1 (Lv 2-10): 각 +10% (10k gold)
 * - Tier 2 (Lv 11-20): 각 +20% (20k gold)
 * - Tier 3 (Lv 21+): 각 +30% (30k gold)
 */
export function getSkillDamageMultiplier(skillLevel: number): number {
  if (skillLevel <= 1) return 1.0;

  let multiplier = 1.0;

  for (let lv = 2; lv <= skillLevel; lv++) {
    if (lv <= 10) {
      // Tier 1: 10k → +10%
      multiplier += 0.10;
    } else if (lv <= 20) {
      // Tier 2: 20k → +20% (골드 비례)
      multiplier += 0.20;
    } else {
      // Tier 3: 30k → +30% (골드 비례)
      multiplier += 0.30;
    }
  }

  return multiplier;
}

/** 다음 레벨 정보 (UI용) */
export function getNextLevelInfo(currentLevel: number, baseDamage: number) {
  const cost = getSkillUpgradeCost(currentLevel);
  const damageIncrease = getSkillDamageIncrease(currentLevel, baseDamage);
  const currentMultiplier = getSkillDamageMultiplier(currentLevel);
  const nextMultiplier = getSkillDamageMultiplier(currentLevel + 1);

  return {
    cost,
    damageIncrease: Math.round(damageIncrease),
    currentMultiplier: Math.round(currentMultiplier * 100),
    nextMultiplier: Math.round(nextMultiplier * 100),
    tier: currentLevel < 10 ? 1 : currentLevel < 20 ? 2 : 3,
  };
}

// ============================================
// 스토어 타입
// ============================================

interface PlayerHeroStore extends PlayerHeroState {
  // 비주얼 이펙트
  visualEffects: SkillVisualEffect[];
  projectiles: HeroProjectile[];

  // 스킬 데미지 (게임 루프에서 처리)
  pendingSkillDamages: PendingSkillDamage[];

  // 자동공격 시스템
  autoAttack: boolean;

  // 레벨업 시스템
  pendingLevelUps: LevelUpResult[];  // 대기 중인 레벨업 모달

  // 디버그 상태
  debugLastAction: string;
  debugLastActionAt: number;

  // 액션 - 영웅 선택
  selectHero: (heroClass: HeroClass) => void;
  clearHero: () => void;

  // 액션 - 이동
  setMoveDirection: (
    direction: "up" | "down" | "left" | "right",
    pressed: boolean
  ) => void;
  updatePosition: (deltaMs: number, bounds: { width: number; height: number }) => void;

  // 액션 - 공격
  setTarget: (targetId: string | null) => void;
  tryBasicAttack: (currentTime: number) => { damage: number; targetId: string } | null;
  toggleAutoAttack: () => void;
  setAutoAttack: (enabled: boolean) => void;

  // 액션 - 스킬
  useSkill: (key: "Q" | "W" | "E", currentTime: number) => boolean;
  updateCooldowns: (deltaMs: number) => void;

  // 액션 - 피해/회복
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  respawn: (x: number, y: number) => void;

  // 액션 - 이펙트
  addVisualEffect: (effect: Omit<SkillVisualEffect, "id" | "startTime">) => void;
  addProjectile: (projectile: Omit<HeroProjectile, "id">) => void;
  updateEffects: (currentTime: number) => void;
  updateProjectiles: (deltaMs: number) => HeroProjectile[];
  removeProjectile: (id: string) => void;

  // 스킬 데미지 처리
  getPendingSkillDamages: () => PendingSkillDamage[];
  clearProcessedSkillDamages: () => void;

  // 디버그 액션
  logAction: (action: string) => void;

  // 스킬 레벨 업그레이드
  upgradeSkill: (
    key: "Q" | "W" | "E",
    gold: number,
    onSpendGold: (amount: number) => boolean
  ) => SkillUpgradeResult;
  getSkillDamage: (key: "Q" | "W" | "E") => number;

  // ============================================
  // 액션 잠금 시스템
  // ============================================

  /** 액션이 현재 잠겨있는지 확인 */
  isActionLocked: () => boolean;

  /** 현재 액션 타입 반환 */
  getActionType: () => ActionType;

  /** 액션 시작 (잠금 상태면 버퍼에 추가) */
  startAction: (actionType: ActionType, currentTime: number) => boolean;

  /** 현재 액션 종료 및 버퍼된 액션 실행 */
  finishAction: (currentTime: number) => void;

  /** 액션 버퍼에 추가 */
  bufferAction: (actionType: BufferedAction["type"]) => void;

  /** 액션 상태 업데이트 (매 프레임 호출) */
  updateAction: (currentTime: number, deltaMs: number) => void;

  /** 방향 업데이트 (이동 기반) */
  updateFacingDirection: () => void;

  // ============================================
  // 레벨 시스템
  // ============================================

  /** 경험치 획득 */
  gainExp: (amount: number) => LevelUpResult[];

  /** 몬스터 처치로 경험치 획득 */
  gainExpFromEnemy: (enemyType: string, wave: number) => LevelUpResult[];

  /** 레벨업 모달 닫기 (하나씩) */
  dismissLevelUp: () => void;

  /** 모든 레벨업 모달 닫기 */
  dismissAllLevelUps: () => void;

  /** 레벨 보너스 스탯 조회 */
  getLevelBonusStats: () => LevelBonusStats;

  /** 필요 경험치 조회 */
  getRequiredExp: () => number;

  /** 경험치 진행률 조회 (0-1) */
  getExpProgress: () => number;

  // 리셋
  reset: () => void;
}

// ============================================
// 초기 상태
// ============================================

const initialState: PlayerHeroState = {
  heroClass: null,
  x: 400,
  y: 300,
  hp: 100,
  maxHp: 100,
  // 레벨 시스템
  level: 1,
  exp: 0,
  totalExp: 0,
  skillCooldowns: { Q: 0, W: 0, E: 0 },
  skillLevels: { ...INITIAL_SKILL_LEVELS },
  isAlive: true,
  isCasting: false,
  moveDirection: { up: false, down: false, left: false, right: false },
  lastAttackTime: 0,
  targetId: null,
  // 액션 잠금 시스템
  activeAction: null,
  bufferedAction: null,
  facingDirection: -Math.PI / 2, // 위쪽을 바라봄
  rotation: 0,
};

// ============================================
// 스토어 생성
// ============================================

let effectIdCounter = 0;
let projectileIdCounter = 0;
let skillDamageIdCounter = 0;

export const usePlayerHeroStore = create<PlayerHeroStore>((set, get) => ({
  ...initialState,
  visualEffects: [],
  projectiles: [],
  pendingSkillDamages: [],
  autoAttack: false,
  pendingLevelUps: [],
  debugLastAction: "",
  debugLastActionAt: 0,

  // ============================================
  // 영웅 선택
  // ============================================

  selectHero: (heroClass) => {
    const heroDef = getHeroByClass(heroClass);
    if (!heroDef) return;

    set({
      heroClass,
      hp: heroDef.baseHp,
      maxHp: heroDef.baseHp,
      isAlive: true,
      skillCooldowns: { Q: 0, W: 0, E: 0 },
      x: 400,
      y: 500, // 하단 스폰
    });
  },

  clearHero: () => {
    set({
      ...initialState,
      visualEffects: [],
      projectiles: [],
    });
  },

  // ============================================
  // 이동
  // ============================================

  setMoveDirection: (direction, pressed) => {
    // 방향 상태만 업데이트 (실제 이동은 updatePosition에서 부드럽게 처리)
    set((state) => ({
      moveDirection: {
        ...state.moveDirection,
        [direction]: pressed,
      },
    }));
  },

  updatePosition: (deltaMs, bounds) => {
    const state = get();
    if (!state.isAlive || !state.heroClass || state.isCasting) return;

    const heroDef = getHeroByClass(state.heroClass);
    if (!heroDef) return;

    const speed = heroDef.baseSpeed * (deltaMs / 1000);
    let { x, y } = state;

    if (state.moveDirection.up) y -= speed;
    if (state.moveDirection.down) y += speed;
    if (state.moveDirection.left) x -= speed;
    if (state.moveDirection.right) x += speed;

    // 경계 처리
    const margin = 20;
    x = Math.max(margin, Math.min(bounds.width - margin, x));
    y = Math.max(margin, Math.min(bounds.height - margin, y));

    set({ x, y });
  },

  // ============================================
  // 공격
  // ============================================

  setTarget: (targetId) => {
    set({ targetId });
  },

  tryBasicAttack: (currentTime) => {
    const state = get();
    if (!state.isAlive || !state.heroClass || !state.targetId) return null;

    const heroDef = getHeroByClass(state.heroClass);
    if (!heroDef) return null;

    // 레벨 보너스 스탯 가져오기
    const levelBonus = get().getLevelBonusStats();

    // 공격 속도에 레벨 보너스 적용 (궁수는 공격 속도 보너스)
    const effectiveAttackSpeed = Math.max(200, heroDef.attackSpeed - levelBonus.atkSpeedBonus);

    // 쿨다운 체크
    if (currentTime - state.lastAttackTime < effectiveAttackSpeed) return null;

    set({ lastAttackTime: currentTime });
    get().logAction(`basicAttack -> ${state.targetId.slice(0, 8)}`);

    // 레벨 보너스 공격력 적용
    const totalDamage = heroDef.baseDamage + levelBonus.bonusAtk;

    return {
      damage: totalDamage,
      targetId: state.targetId,
    };
  },

  toggleAutoAttack: () => {
    set((state) => {
      const newValue = !state.autoAttack;
      console.log("[HeroStore] autoAttack:", newValue);
      return { autoAttack: newValue };
    });
    get().logAction("toggleAutoAttack");
  },

  setAutoAttack: (enabled) => {
    set({ autoAttack: enabled });
    get().logAction(`setAutoAttack: ${enabled}`);
  },

  // ============================================
  // 스킬
  // ============================================

  useSkill: (key, currentTime) => {
    const state = get();
    console.log(`[HeroStore] useSkill(${key}) called - alive:${state.isAlive} hero:${state.heroClass} cd:${state.skillCooldowns[key]} locked:${state.isActionLocked()}`);

    if (!state.isAlive || !state.heroClass) {
      console.log(`[HeroStore] useSkill(${key}) BLOCKED - not alive or no hero`);
      return false;
    }

    const heroDef = getHeroByClass(state.heroClass);
    if (!heroDef) {
      console.log(`[HeroStore] useSkill(${key}) BLOCKED - no heroDef`);
      return false;
    }

    // 쿨다운 체크
    if (state.skillCooldowns[key] > 0) {
      console.log(`[HeroStore] useSkill(${key}) BLOCKED - on cooldown: ${state.skillCooldowns[key]}`);
      return false;
    }

    // 모든 클래스: 액션 시스템 사용
    const actionType = `skill_${key}` as "skill_Q" | "skill_W" | "skill_E";
    const success = state.startAction(actionType, currentTime);
    console.log(`[HeroStore] useSkill(${key}) via action system: ${success}`);
    return success;

    // 아래는 더 이상 사용되지 않음 (레거시 코드, 추후 제거 가능)
    /*
    const skillIndex = key === "Q" ? 0 : key === "W" ? 1 : 2;
    const skill = heroDef.skills[skillIndex];

    console.log(`[HeroStore] useSkill(${key}) SUCCESS (legacy) - ${skill.name}`);
    get().logAction(`skill:${key} (${skill.name})`);

    // 쿨다운 설정
    set((s) => ({
      skillCooldowns: {
        ...s.skillCooldowns,
        [key]: skill.cooldown,
      },
    }));

    // 이펙트 추가 (스킬 타입에 따라)
    // 스프라이트 중심 좌표 (발 위치에서 스프라이트 높이의 절반만큼 위)
    const heroSpriteOffset = 24; // heroSize(48) / 2
    const effectX = state.x;
    const effectY = state.y - heroSpriteOffset; // 스프라이트 중심

    const effect = skill.effect;
    switch (effect.type) {
      case "dash":
        get().addVisualEffect({
          type: "dash",
          x: effectX,
          y: effectY,
          duration: 600,
          color: heroDef.color,
        });
        break;
      case "aoe":
        get().addVisualEffect({
          type: "aoe",
          x: effectX,
          y: effectY,
          radius: effect.radius,
          duration: 800,
          color: heroDef.color,
        });
        break;
      case "fireball":
        get().addVisualEffect({
          type: "fireball",
          x: effectX,
          y: effectY,
          radius: effect.radius,
          duration: 800,
          color: "#FF6B00",
        });
        break;
      case "frostzone":
        get().addVisualEffect({
          type: "frostzone",
          x: effectX,
          y: state.y, // 발 아래 장판이므로 발 위치 사용
          radius: effect.radius,
          duration: effect.duration * 1000,
          color: "#00CED1",
        });
        break;
      case "meteor":
        get().addVisualEffect({
          type: "meteor_warning",
          x: effectX,
          y: effectY - 50, // 영웅 앞쪽
          radius: effect.radius,
          duration: effect.delay * 1000,
          color: "#FF4500",
        });
        // 딜레이 후 폭발
        setTimeout(() => {
          get().addVisualEffect({
            type: "meteor_impact",
            x: effectX,
            y: effectY - 50,
            radius: effect.radius,
            duration: 1000,
            color: "#FF4500",
          });
        }, effect.delay * 1000);
        break;

      // ============================================
      // 궁수 스킬 이펙트
      // ============================================
      case "multishot":
        // 연사: 3발 화살 발사 이펙트
        for (let i = 0; i < effect.count; i++) {
          const angle = -15 + i * 15; // -15°, 0°, +15°
          setTimeout(() => {
            get().addVisualEffect({
              type: "multishot_arrow",
              x: effectX,
              y: effectY,
              angle: angle,
              duration: 800,
              color: heroDef.color,
            });
          }, i * 150);
        }
        break;

      case "piercing":
        // 관통화살: 길게 뻗는 화살 이펙트
        get().addVisualEffect({
          type: "piercing_arrow",
          x: effectX,
          y: effectY,
          radius: effect.length,
          duration: 1200,
          color: heroDef.color,
        });
        break;

      case "trap":
        // 덫: 바닥에 설치하므로 발 위치 사용
        get().addVisualEffect({
          type: "trap",
          x: effectX,
          y: state.y,
          radius: 50,
          duration: effect.duration * 1000,
          color: "#8B4513",
        });
        break;
    }

    // ============================================
    // 스킬 데미지 처리를 위한 pending 추가
    // ============================================
    // 바닥 스킬(frostzone, trap)은 발 위치, 그 외는 스프라이트 중심 사용
    const isGroundSkill = effect.type === "frostzone" || effect.type === "trap";
    const damageY = isGroundSkill ? state.y : effectY;
    const damageYForMeteor = effect.type === "meteor" ? effectY - 50 : damageY;

    // 스킬 레벨에 따른 데미지 스케일링 적용
    const baseDamage = skill.damage || 0;
    const skillLevel = state.skillLevels[key].level;
    const damageMultiplier = getSkillDamageMultiplier(skillLevel);

    // 레벨 보너스 스킬 데미지 적용
    const levelBonus = get().getLevelBonusStats();
    const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
    const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);

    const pendingDamage: PendingSkillDamage = {
      id: `skill_${++skillDamageIdCounter}`,
      type: effect.type,
      x: effectX,
      y: damageYForMeteor,
      damage: scaledDamage,
      radius: "radius" in effect ? effect.radius : undefined,
      delay: effect.type === "meteor" ? effect.delay * 1000 : 0,
      createdAt: currentTime,
      processed: false,
      bonusThreshold: effect.type === "execute" ? effect.bonusThreshold : undefined,
      slowPercent: "slowPercent" in effect ? effect.slowPercent : undefined,
      slowDuration: effect.type === "frostzone" ? effect.duration * 1000 :
                    effect.type === "trap" ? effect.duration * 1000 : undefined,
    };

    set((s) => ({
      pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
    }));

    console.log(`[HeroStore] Added pending skill damage:`, pendingDamage);

    return true;
    */
  },

  updateCooldowns: (deltaMs) => {
    const deltaSec = deltaMs / 1000;
    set((state) => ({
      skillCooldowns: {
        Q: Math.max(0, state.skillCooldowns.Q - deltaSec),
        W: Math.max(0, state.skillCooldowns.W - deltaSec),
        E: Math.max(0, state.skillCooldowns.E - deltaSec),
      },
    }));
  },

  // ============================================
  // 피해/회복
  // ============================================

  takeDamage: (amount) => {
    set((state) => {
      const newHp = Math.max(0, state.hp - amount);
      return {
        hp: newHp,
        isAlive: newHp > 0,
      };
    });
  },

  heal: (amount) => {
    set((state) => ({
      hp: Math.min(state.maxHp, state.hp + amount),
    }));
  },

  respawn: (x, y) => {
    const state = get();
    if (!state.heroClass) return;

    const heroDef = getHeroByClass(state.heroClass);
    if (!heroDef) return;

    set({
      x,
      y,
      hp: heroDef.baseHp,
      isAlive: true,
      skillCooldowns: { Q: 0, W: 0, E: 0 },
    });
  },

  // ============================================
  // 이펙트
  // ============================================

  addVisualEffect: (effect) => {
    const id = `effect_${++effectIdCounter}`;
    const newEffect: SkillVisualEffect = {
      ...effect,
      id,
      startTime: performance.now(),
    };
    set((state) => ({
      visualEffects: [...state.visualEffects, newEffect],
    }));
  },

  addProjectile: (projectile) => {
    const id = `proj_${++projectileIdCounter}`;
    set((state) => ({
      projectiles: [...state.projectiles, { ...projectile, id }],
    }));
  },

  updateEffects: (currentTime) => {
    set((state) => ({
      visualEffects: state.visualEffects.filter(
        (e) => currentTime - e.startTime < e.duration
      ),
    }));
  },

  updateProjectiles: (deltaMs) => {
    const state = get();
    const completed: HeroProjectile[] = [];
    const updated: HeroProjectile[] = [];

    for (const proj of state.projectiles) {
      const dx = proj.targetX - proj.x;
      const dy = proj.targetY - proj.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 5) {
        // 도착
        completed.push(proj);
      } else {
        const moveAmount = proj.speed * (deltaMs / 1000);
        const ratio = Math.min(1, moveAmount / dist);
        updated.push({
          ...proj,
          x: proj.x + dx * ratio,
          y: proj.y + dy * ratio,
        });
      }
    }

    set({ projectiles: updated });
    return completed;
  },

  removeProjectile: (id) => {
    set((state) => ({
      projectiles: state.projectiles.filter((p) => p.id !== id),
    }));
  },

  // ============================================
  // 스킬 데미지 처리
  // ============================================

  getPendingSkillDamages: () => {
    return get().pendingSkillDamages.filter((d) => !d.processed);
  },

  clearProcessedSkillDamages: () => {
    set((state) => ({
      pendingSkillDamages: state.pendingSkillDamages.filter((d) => !d.processed),
    }));
  },

  // ============================================
  // 디버그
  // ============================================

  logAction: (action) => {
    console.log(`[HeroStore] ACTION: ${action}`);
    set({
      debugLastAction: action,
      debugLastActionAt: Date.now(),
    });
  },

  // ============================================
  // 스킬 레벨 업그레이드
  // ============================================

  upgradeSkill: (key, gold, onSpendGold) => {
    const state = get();
    if (!state.heroClass) {
      return {
        success: false,
        newLevel: 0,
        goldSpent: 0,
        damageIncrease: 0,
        message: "영웅이 선택되지 않았습니다.",
      };
    }

    const currentLevel = state.skillLevels[key].level;
    const cost = getSkillUpgradeCost(currentLevel);

    // 골드 체크 및 소비
    if (gold < cost) {
      return {
        success: false,
        newLevel: currentLevel,
        goldSpent: 0,
        damageIncrease: 0,
        message: `골드가 부족합니다. (필요: ${cost.toLocaleString()})`,
      };
    }

    if (!onSpendGold(cost)) {
      return {
        success: false,
        newLevel: currentLevel,
        goldSpent: 0,
        damageIncrease: 0,
        message: "골드 소비에 실패했습니다.",
      };
    }

    // 스킬 데미지 계산을 위한 기본 데미지
    const heroDef = getHeroByClass(state.heroClass);
    const skillIndex = key === "Q" ? 0 : key === "W" ? 1 : 2;
    const skill = heroDef?.skills[skillIndex];
    const baseDamage = skill?.damage || 0;
    const damageIncrease = getSkillDamageIncrease(currentLevel, baseDamage);

    // 레벨 업그레이드
    const newLevel = currentLevel + 1;
    set((s) => ({
      skillLevels: {
        ...s.skillLevels,
        [key]: {
          level: newLevel,
          totalInvested: s.skillLevels[key].totalInvested + cost,
        },
      },
    }));

    get().logAction(`upgradeSkill:${key} Lv${currentLevel} -> Lv${newLevel}`);
    console.log(
      `[HeroStore] Skill ${key} upgraded: Lv${currentLevel} -> Lv${newLevel}, cost: ${cost}, damage+: ${damageIncrease.toFixed(1)}`
    );

    return {
      success: true,
      newLevel,
      goldSpent: cost,
      damageIncrease: Math.round(damageIncrease),
      message: `${key} 스킬 레벨 ${newLevel} 달성!`,
    };
  },

  getSkillDamage: (key) => {
    const state = get();
    if (!state.heroClass) return 0;

    const heroDef = getHeroByClass(state.heroClass);
    if (!heroDef) return 0;

    const skillIndex = key === "Q" ? 0 : key === "W" ? 1 : 2;
    const skill = heroDef.skills[skillIndex];
    const baseDamage = skill.damage || 0;
    const skillLevel = state.skillLevels[key].level;
    const multiplier = getSkillDamageMultiplier(skillLevel);

    // 레벨 보너스 스킬 데미지 적용
    const levelBonus = get().getLevelBonusStats();
    const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;

    return Math.round(baseDamage * multiplier * levelSkillMultiplier);
  },

  // ============================================
  // 액션 잠금 시스템
  // ============================================

  isActionLocked: () => {
    const { activeAction } = get();
    if (!activeAction) return false;
    return activeAction.type !== "idle" && activeAction.type !== "moving";
  },

  getActionType: () => {
    const { activeAction } = get();
    return activeAction?.type || "idle";
  },

  startAction: (actionType, currentTime) => {
    const state = get();
    if (!state.isAlive || !state.heroClass) return false;

    // 이미 잠긴 상태면 버퍼에 추가
    if (state.isActionLocked()) {
      if (actionType !== "idle" && actionType !== "moving") {
        state.bufferAction(actionType as BufferedAction["type"]);
      }
      return false;
    }

    // 클래스별 액션 설정 가져오기
    const actionConfigs = state.heroClass === "archer"
      ? ARCHER_ACTION_CONFIGS
      : state.heroClass === "mage"
        ? MAGE_ACTION_CONFIGS
        : WARRIOR_ACTION_CONFIGS;
    const config = actionConfigs[actionType];

    if (!config && actionType !== "idle" && actionType !== "moving") {
      console.warn(`[HeroStore] Unknown action config: ${actionType} for ${state.heroClass}`);
      return false;
    }

    const duration = config?.duration || 0;
    const heroDef = getHeroByClass(state.heroClass);

    // ============================================
    // 전사 스킬
    // ============================================
    if (state.heroClass === "warrior") {
      // 대시 스킬 (Q)
      if (actionType === "skill_Q") {
        const dashDistance = 120;
        const direction = state.facingDirection;
        const targetX = state.x + Math.cos(direction) * dashDistance;
        const targetY = state.y + Math.sin(direction) * dashDistance;

        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            startX: state.x,
            startY: state.y,
            targetX,
            targetY,
            direction,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, Q: heroDef.skills[0].cooldown },
          }));
        }
        get().logAction(`action:skill_Q (dash)`);
        return true;
      }

      // 회전베기 (W)
      if (actionType === "skill_W") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            startRotation: state.rotation,
            targetRotation: state.rotation + 360,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, W: heroDef.skills[1].cooldown },
          }));
        }
        get().logAction(`action:skill_W (spin)`);
        return true;
      }

      // 처단 (E)
      if (actionType === "skill_E") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            direction: state.facingDirection,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, E: heroDef.skills[2].cooldown },
          }));
        }
        get().logAction(`action:skill_E (execute)`);
        return true;
      }
    }

    // ============================================
    // 궁수 스킬
    // ============================================
    if (state.heroClass === "archer") {
      // 연사 (Q) - 3발 연속
      if (actionType === "skill_Q") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            direction: state.facingDirection,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, Q: heroDef.skills[0].cooldown },
          }));
        }
        get().logAction(`action:skill_Q (multishot)`);
        return true;
      }

      // 관통화살 (W)
      if (actionType === "skill_W") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            direction: state.facingDirection,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, W: heroDef.skills[1].cooldown },
          }));
        }
        get().logAction(`action:skill_W (piercing)`);
        return true;
      }

      // 덫 (E)
      if (actionType === "skill_E") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, E: heroDef.skills[2].cooldown },
          }));
        }
        get().logAction(`action:skill_E (trap)`);
        return true;
      }
    }

    // ============================================
    // 마법사 스킬
    // ============================================
    if (state.heroClass === "mage") {
      // 화염구 (Q) - 전방 폭발
      if (actionType === "skill_Q") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            direction: state.facingDirection,
            startX: state.x,
            startY: state.y,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, Q: heroDef.skills[0].cooldown },
          }));
        }
        get().logAction(`action:skill_Q (fireball)`);
        return true;
      }

      // 냉기장 (W) - 장판 설치
      if (actionType === "skill_W") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, W: heroDef.skills[1].cooldown },
          }));
        }
        get().logAction(`action:skill_W (frostzone)`);
        return true;
      }

      // 메테오 (E) - 딜레이 후 폭발
      if (actionType === "skill_E") {
        set({
          activeAction: {
            type: actionType,
            startTime: currentTime,
            duration,
            direction: state.facingDirection,
            startX: state.x,
            startY: state.y,
            damageApplied: false,
          },
          isCasting: true,
        });

        if (heroDef) {
          set((s) => ({
            skillCooldowns: { ...s.skillCooldowns, E: heroDef.skills[2].cooldown },
          }));
        }
        get().logAction(`action:skill_E (meteor)`);
        return true;
      }
    }

    // 기본 공격 (공통)
    if (actionType === "basic_attack") {
      set({
        activeAction: {
          type: actionType,
          startTime: currentTime,
          duration,
          direction: state.facingDirection,
          damageApplied: false,
        },
        isCasting: true,
      });

      get().logAction(`action:basic_attack`);
      return true;
    }

    // idle 또는 moving
    set({
      activeAction: {
        type: actionType,
        startTime: currentTime,
        duration: 0,
      },
      isCasting: false,
    });
    return true;
  },

  finishAction: (currentTime) => {
    const { bufferedAction } = get();

    // 버퍼된 액션 실행
    if (bufferedAction) {
      set({ bufferedAction: null, activeAction: null, isCasting: false });
      // get()으로 최신 상태 참조하여 startAction 호출
      get().startAction(bufferedAction.type, currentTime);
    } else {
      set({
        activeAction: null,
        isCasting: false,
        rotation: 0, // 회전 리셋
      });
    }
  },

  bufferAction: (actionType) => {
    const state = get();

    // 쿨다운 체크
    if (actionType.startsWith("skill_")) {
      const key = actionType.replace("skill_", "") as "Q" | "W" | "E";
      if (state.skillCooldowns[key] > 0) {
        console.log(`[HeroStore] Skill ${key} on cooldown, not buffering`);
        return;
      }
    }

    set({
      bufferedAction: {
        type: actionType,
        timestamp: performance.now(),
      },
    });
    console.log(`[HeroStore] Buffered action: ${actionType}`);
  },

  updateAction: (currentTime, deltaMs) => {
    const state = get();
    const { activeAction, heroClass } = state;

    if (!activeAction || !heroClass) return;
    if (activeAction.type === "idle" || activeAction.type === "moving") return;

    const elapsed = currentTime - activeAction.startTime;
    const progress = Math.min(1, elapsed / activeAction.duration);

    // 클래스별 액션 설정 가져오기
    const actionConfigs = heroClass === "archer"
      ? ARCHER_ACTION_CONFIGS
      : heroClass === "mage"
        ? MAGE_ACTION_CONFIGS
        : WARRIOR_ACTION_CONFIGS;
    const config = actionConfigs[activeAction.type];

    const heroDef = getHeroByClass(heroClass);
    const heroSpriteOffset = 24;
    const effectX = state.x;
    const effectY = state.y - heroSpriteOffset;

    // ============================================
    // 전사 스킬 업데이트
    // ============================================
    if (heroClass === "warrior") {
      // 대시 중 위치 업데이트 (Q 스킬)
      if (activeAction.type === "skill_Q" &&
          activeAction.startX !== undefined &&
          activeAction.targetX !== undefined &&
          activeAction.startY !== undefined &&
          activeAction.targetY !== undefined) {

        const easeProgress = 1 - Math.pow(1 - progress, 2);
        const newX = activeAction.startX + (activeAction.targetX - activeAction.startX) * easeProgress;
        const newY = activeAction.startY + (activeAction.targetY - activeAction.startY) * easeProgress;
        set({ x: newX, y: newY });
      }

      // 회전 업데이트 (W 스킬)
      if (activeAction.type === "skill_W" &&
          activeAction.startRotation !== undefined &&
          activeAction.targetRotation !== undefined) {

        const newRotation = activeAction.startRotation +
          (activeAction.targetRotation - activeAction.startRotation) * progress;
        set({ rotation: newRotation });
      }

      // 데미지 적용 시점 체크
      if (config && !activeAction.damageApplied && progress >= config.damageFrame && heroDef) {
        let skillIndex = -1;
        if (activeAction.type === "skill_Q") skillIndex = 0;
        else if (activeAction.type === "skill_W") skillIndex = 1;
        else if (activeAction.type === "skill_E") skillIndex = 2;

        if (skillIndex >= 0) {
          const skill = heroDef.skills[skillIndex];
          const key = activeAction.type.replace("skill_", "") as "Q" | "W" | "E";
          const baseDamage = skill.damage || 0;
          const skillLevel = state.skillLevels[key].level;
          const damageMultiplier = getSkillDamageMultiplier(skillLevel);
          // 레벨 보너스 스킬 데미지 적용
          const levelBonus = get().getLevelBonusStats();
          const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
          const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);

          const effect = skill.effect;
          const pendingDamage: PendingSkillDamage = {
            id: `skill_${++skillDamageIdCounter}`,
            type: effect.type,
            x: effectX,
            y: effectY,
            damage: scaledDamage,
            radius: "radius" in effect ? effect.radius : undefined,
            delay: 0,
            createdAt: currentTime,
            processed: false,
            bonusThreshold: effect.type === "execute" ? effect.bonusThreshold : undefined,
            slowPercent: "slowPercent" in effect ? effect.slowPercent : undefined,
          };

          set((s) => ({
            activeAction: { ...s.activeAction!, damageApplied: true },
            pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
          }));

          state.addVisualEffect({
            type: activeAction.type === "skill_Q" ? "dash" :
                  activeAction.type === "skill_W" ? "aoe" : "execute",
            x: effectX,
            y: effectY,
            radius: "radius" in effect ? effect.radius : 50,
            duration: 400,
            color: heroDef.color,
          });
        }
      }
    }

    // ============================================
    // 궁수 스킬 업데이트
    // ============================================
    if (heroClass === "archer" && heroDef) {
      // 연사 (Q) - 3발 연속 (progress 0.2, 0.5, 0.8)
      if (activeAction.type === "skill_Q") {
        const shotFrames = [0.2, 0.5, 0.8];
        // damageApplied를 비트마스크처럼 사용하지 않고, 각 발사 시점을 체크
        // activeAction에 shotsFired 카운터가 없으므로 간단히 처리
        const skill = heroDef.skills[0];
        const baseDamage = skill.damage || 0;
        const skillLevel = state.skillLevels.Q.level;
        const damageMultiplier = getSkillDamageMultiplier(skillLevel);
        // 레벨 보너스 스킬 데미지 적용
        const levelBonus = get().getLevelBonusStats();
        const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
        const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);

        // 각 발사 시점 체크 (간단한 방식: progress 기반)
        for (let i = 0; i < shotFrames.length; i++) {
          const prevProgress = (elapsed - deltaMs) / activeAction.duration;
          if (prevProgress < shotFrames[i] && progress >= shotFrames[i]) {
            // 발사!
            const angle = activeAction.direction || state.facingDirection;
            const spreadAngle = (i - 1) * 0.15; // -0.15, 0, +0.15 radian (~8.5°)

            state.addVisualEffect({
              type: "multishot_arrow",
              x: effectX,
              y: effectY,
              angle: spreadAngle * (180 / Math.PI),
              duration: 600,
              color: heroDef.color,
            });

            // 데미지 추가
            const pendingDamage: PendingSkillDamage = {
              id: `skill_${++skillDamageIdCounter}`,
              type: "multishot",
              x: effectX + Math.cos(angle + spreadAngle) * 150,
              y: effectY + Math.sin(angle + spreadAngle) * 150,
              damage: scaledDamage,
              radius: 30,
              delay: 0,
              createdAt: currentTime,
              processed: false,
            };

            set((s) => ({
              pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
            }));
          }
        }

        // 마지막 발사 후 damageApplied 설정
        if (progress >= 0.8 && !activeAction.damageApplied) {
          set((s) => ({
            activeAction: { ...s.activeAction!, damageApplied: true },
          }));
        }
      }

      // 관통화살 (W) - 강력한 관통 화살, 직선 방향 모든 적 관통
      if (activeAction.type === "skill_W" && config && !activeAction.damageApplied && progress >= config.damageFrame) {
        const skill = heroDef.skills[1];
        const baseDamage = skill.damage || 0;
        const skillLevel = state.skillLevels.W.level;
        const damageMultiplier = getSkillDamageMultiplier(skillLevel);
        // 레벨 보너스 스킬 데미지 적용
        const levelBonus = get().getLevelBonusStats();
        const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
        const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);
        const angle = activeAction.direction || state.facingDirection;
        const piercingLength = 350; // 더 긴 사거리

        // 강력한 관통화살 이펙트
        state.addVisualEffect({
          type: "piercing_arrow",
          x: effectX,
          y: effectY,
          radius: piercingLength,
          angle: angle * (180 / Math.PI), // degrees
          duration: 600, // 빠르게 지나감
          color: "#FFD700", // 황금색 화살
        });

        // 관통 데미지 - 방향 정보 포함
        const pendingDamage: PendingSkillDamage = {
          id: `skill_${++skillDamageIdCounter}`,
          type: "piercing",
          x: effectX,
          y: effectY,
          damage: scaledDamage,
          radius: piercingLength,
          delay: 0,
          createdAt: currentTime,
          processed: false,
          direction: angle, // 관통 방향
          hitEnemies: [], // 이미 맞은 적 추적
        };

        set((s) => ({
          activeAction: { ...s.activeAction!, damageApplied: true },
          pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
        }));

        console.log(`[Archer] Piercing arrow fired! angle: ${(angle * 180 / Math.PI).toFixed(1)}°, damage: ${scaledDamage}`);
      }

      // 덫 (E) - 30초 지속, 몬스터 밟으면 폭발
      if (activeAction.type === "skill_E" && config && !activeAction.damageApplied && progress >= config.damageFrame) {
        const skill = heroDef.skills[2];
        const baseDamage = skill.damage || 80;
        const skillLevel = state.skillLevels.E.level;
        const damageMultiplier = getSkillDamageMultiplier(skillLevel);
        // 레벨 보너스 스킬 데미지 적용
        const levelBonus = get().getLevelBonusStats();
        const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
        const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);
        const effect = skill.effect as { type: "trap"; duration: number; damage: number; explosionRadius: number };
        const trapRadius = effect.explosionRadius || 60;

        // 덫 비주얼 (30초 지속)
        state.addVisualEffect({
          type: "trap",
          x: effectX,
          y: state.y, // 발 위치에 설치
          radius: trapRadius,
          duration: effect.duration * 1000, // 30초
          color: "#8B4513",
        });

        // 덫 데미지 - triggered=false로 설정, 몬스터가 밟으면 triggered됨
        const pendingDamage: PendingSkillDamage = {
          id: `skill_${++skillDamageIdCounter}`,
          type: "trap",
          x: effectX,
          y: state.y,
          damage: scaledDamage,
          radius: trapRadius,
          delay: 0,
          createdAt: currentTime,
          processed: false,
          trapTriggered: false, // 아직 터지지 않음
          trapDuration: effect.duration * 1000, // 30초 지속
        };

        set((s) => ({
          activeAction: { ...s.activeAction!, damageApplied: true },
          pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
        }));

        console.log(`[Archer] Trap placed at (${effectX}, ${state.y}) - damage: ${scaledDamage}, radius: ${trapRadius}, duration: ${effect.duration}s`);
      }
    }

    // ============================================
    // 마법사 스킬 업데이트
    // ============================================
    if (heroClass === "mage" && heroDef) {
      // 화염구 (Q) - 전방 폭발
      if (activeAction.type === "skill_Q" && config && !activeAction.damageApplied && progress >= config.damageFrame) {
        const skill = heroDef.skills[0];
        const baseDamage = skill.damage || 0;
        const skillLevel = state.skillLevels.Q.level;
        const damageMultiplier = getSkillDamageMultiplier(skillLevel);
        // 레벨 보너스 스킬 데미지 적용
        const levelBonus = get().getLevelBonusStats();
        const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
        const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);
        const angle = activeAction.direction || state.facingDirection;
        const fireballDistance = 80; // 전방 폭발 위치

        // 스킬 시작 시 저장된 위치 사용 (없으면 현재 위치 fallback)
        const skillOriginX = activeAction.startX ?? state.x;
        const skillOriginY = (activeAction.startY ?? state.y) - heroSpriteOffset;

        // 화염구 발사 위치 (영웅 전방)
        const targetX = skillOriginX + Math.cos(angle) * fireballDistance;
        const targetY = skillOriginY + Math.sin(angle) * fireballDistance;

        state.addVisualEffect({
          type: "fireball",
          x: targetX,
          y: targetY,
          radius: 60,
          duration: 600,
          color: "#FF6B00",
        });

        // 화염구 데미지
        const pendingDamage: PendingSkillDamage = {
          id: `skill_${++skillDamageIdCounter}`,
          type: "fireball",
          x: targetX,
          y: targetY,
          damage: scaledDamage,
          radius: 60,
          delay: 0,
          createdAt: currentTime,
          processed: false,
        };

        set((s) => ({
          activeAction: { ...s.activeAction!, damageApplied: true },
          pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
        }));
      }

      // 냉기장 (W) - 장판 설치
      if (activeAction.type === "skill_W" && config && !activeAction.damageApplied && progress >= config.damageFrame) {
        const skill = heroDef.skills[1];
        const effect = skill.effect as { type: "frostzone"; radius: number; duration: number; slowPercent: number };

        state.addVisualEffect({
          type: "frostzone",
          x: effectX,
          y: state.y, // 발 위치에 설치
          radius: effect.radius,
          duration: effect.duration * 1000,
          color: "#00CED1",
        });

        // 냉기장 데미지 (슬로우)
        const pendingDamage: PendingSkillDamage = {
          id: `skill_${++skillDamageIdCounter}`,
          type: "frostzone",
          x: effectX,
          y: state.y,
          damage: 0,
          radius: effect.radius,
          delay: 0,
          createdAt: currentTime,
          processed: false,
          slowPercent: effect.slowPercent,
          slowDuration: effect.duration * 1000,
        };

        set((s) => ({
          activeAction: { ...s.activeAction!, damageApplied: true },
          pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
        }));
      }

      // 메테오 (E) - 1초 딜레이 후 폭발
      if (activeAction.type === "skill_E" && config && !activeAction.damageApplied && progress >= config.damageFrame) {
        const skill = heroDef.skills[2];
        const effect = skill.effect as { type: "meteor"; radius: number; damage: number; delay: number };
        const baseDamage = effect.damage;
        const skillLevel = state.skillLevels.E.level;
        const damageMultiplier = getSkillDamageMultiplier(skillLevel);
        // 레벨 보너스 스킬 데미지 적용
        const levelBonus = get().getLevelBonusStats();
        const levelSkillMultiplier = 1 + levelBonus.skillDmgBonus / 100;
        const scaledDamage = Math.round(baseDamage * damageMultiplier * levelSkillMultiplier);
        const angle = activeAction.direction || state.facingDirection;
        const meteorDistance = 100; // 전방 메테오 위치

        // 스킬 시작 시 저장된 위치 사용 (없으면 현재 위치 fallback)
        const skillOriginX = activeAction.startX ?? state.x;
        const skillOriginY = (activeAction.startY ?? state.y) - heroSpriteOffset;

        // 메테오 착탄 위치 (영웅 전방)
        const targetX = skillOriginX + Math.cos(angle) * meteorDistance;
        const targetY = skillOriginY + Math.sin(angle) * meteorDistance;

        // 메테오 경고 마커 표시
        state.addVisualEffect({
          type: "meteor_warning",
          x: targetX,
          y: targetY,
          radius: effect.radius,
          duration: effect.delay * 1000,
          color: "#FF4500",
        });

        // 1초 후 메테오 폭발 이펙트
        setTimeout(() => {
          state.addVisualEffect({
            type: "meteor_impact",
            x: targetX,
            y: targetY,
            radius: effect.radius,
            duration: 800,
            color: "#FF4500",
          });
        }, effect.delay * 1000);

        // 메테오 데미지 (1초 딜레이)
        const pendingDamage: PendingSkillDamage = {
          id: `skill_${++skillDamageIdCounter}`,
          type: "meteor",
          x: targetX,
          y: targetY,
          damage: scaledDamage,
          radius: effect.radius,
          delay: effect.delay * 1000,
          createdAt: currentTime,
          processed: false,
        };

        set((s) => ({
          activeAction: { ...s.activeAction!, damageApplied: true },
          pendingSkillDamages: [...s.pendingSkillDamages, pendingDamage],
        }));
      }
    }

    // 액션 종료 체크
    if (progress >= 1) {
      state.finishAction(currentTime);
    }
  },

  updateFacingDirection: () => {
    const { moveDirection } = get();
    let dx = 0, dy = 0;

    if (moveDirection.up) dy -= 1;
    if (moveDirection.down) dy += 1;
    if (moveDirection.left) dx -= 1;
    if (moveDirection.right) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const angle = Math.atan2(dy, dx);
      set({ facingDirection: angle });
    }
  },

  // ============================================
  // 레벨 시스템
  // ============================================

  gainExp: (amount: number): LevelUpResult[] => {
    const state = get();
    if (!state.heroClass || !state.isAlive) return [];

    const result = processExpGain(
      state.heroClass,
      state.level,
      state.exp,
      state.totalExp,
      amount
    );

    // 레벨업 발생 시 HP 증가 적용
    let newMaxHp = state.maxHp;
    let newHp = state.hp;
    if (result.levelUps.length > 0) {
      const newBonusStats = calculateLevelBonusStats(state.heroClass, result.newLevel);
      const heroDef = getHeroByClass(state.heroClass);
      if (heroDef) {
        newMaxHp = heroDef.baseHp + newBonusStats.bonusHp;
        // 레벨업 시 HP도 증가분만큼 회복
        const hpIncrease = newMaxHp - state.maxHp;
        newHp = Math.min(newMaxHp, state.hp + hpIncrease);
      }
    }

    set({
      level: result.newLevel,
      exp: result.newExp,
      totalExp: result.newTotalExp,
      maxHp: newMaxHp,
      hp: newHp,
      pendingLevelUps: [...state.pendingLevelUps, ...result.levelUps],
    });

    if (result.levelUps.length > 0) {
      console.log(`[HeroStore] Gained ${amount} EXP, Level ${state.level} -> ${result.newLevel}`);
    }

    return result.levelUps;
  },

  gainExpFromEnemy: (enemyType: string, wave: number): LevelUpResult[] => {
    const expAmount = getEnemyExp(enemyType, wave);
    console.log(`[HeroStore] Enemy killed: ${enemyType} (Wave ${wave}) -> +${expAmount} EXP`);
    return get().gainExp(expAmount);
  },

  dismissLevelUp: () => {
    set((state) => ({
      pendingLevelUps: state.pendingLevelUps.slice(1),
    }));
  },

  dismissAllLevelUps: () => {
    set({ pendingLevelUps: [] });
  },

  getLevelBonusStats: (): LevelBonusStats => {
    const state = get();
    if (!state.heroClass) {
      return {
        bonusAtk: 0,
        bonusHp: 0,
        skillDmgBonus: 0,
        atkSpeedBonus: 0,
        critChance: 0,
        critDamage: 0,
        cooldownReduction: 0,
      };
    }
    return calculateLevelBonusStats(state.heroClass, state.level);
  },

  getRequiredExp: (): number => {
    return getRequiredExp(get().level);
  },

  getExpProgress: (): number => {
    const state = get();
    const required = getRequiredExp(state.level);
    if (required === Infinity) return 1;
    return state.exp / required;
  },

  // ============================================
  // 리셋
  // ============================================

  reset: () => {
    set({
      ...initialState,
      skillLevels: { ...INITIAL_SKILL_LEVELS },
      visualEffects: [],
      projectiles: [],
      pendingSkillDamages: [],
      pendingLevelUps: [],
      autoAttack: false,
      debugLastAction: "",
      debugLastActionAt: 0,
    });
  },
}));

// 디버깅용 전역 변수 노출
if (typeof window !== "undefined") {
  (window as unknown as { __PLAYER_HERO_STORE__: typeof usePlayerHeroStore }).__PLAYER_HERO_STORE__ = usePlayerHeroStore;
}
