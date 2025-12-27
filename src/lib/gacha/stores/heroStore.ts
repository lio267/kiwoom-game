/**
 * 영웅 가챠 & 덱 관리 스토어
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  OwnedHero,
  Deck,
  DeckSlot,
  GachaState,
  PullResult,
  HeroGrade,
  HeroDefinition,
  DeployedHero,
  ComputedStats,
} from "../types";
import {
  GRADE_PROBABILITIES,
  DUPLICATE_SHARDS,
  STAR_UPGRADE_COSTS,
  PITY_CONFIG,
  GACHA_COST,
  GACHA_10_COST,
} from "../types";
import { HEROES, getHeroesByGrade, getHeroById, checkHeroPoolInvariants } from "../data/heroes";
import { getGachaRNG } from "../rng";
import { computeHeroStats, computeStatsForOwnedHero } from "../utils/statsCalculator";
import { checkRarityInvariants } from "../config/rarityConfig";

// ============================================
// 개발 모드 디버그 유틸
// ============================================

const isDev = process.env.NODE_ENV === "development";

function debugLog(message: string, data?: unknown): void {
  if (isDev) {
    console.debug(`[HeroStore] ${message}`, data ?? "");
  }
}

// ============================================
// 스토어 타입 정의
// ============================================

/** 배치된 영웅 최대 수 */
export const MAX_DEPLOYED_HEROES = 2;

interface HeroStoreState {
  // 소유 영웅
  ownedHeroes: OwnedHero[];

  // 가챠 상태
  gachaState: GachaState;

  // 덱 (최대 3명)
  deck: Deck;

  // 배치된 영웅 (전투 유닛)
  deployedHeroes: DeployedHero[];

  // 스킬 쿨다운 상태
  skillCooldowns: Record<string, number>; // heroId -> 남은 쿨다운

  // 디버그: 최근 뽑기 결과 (최대 10개)
  lastDrawResults: PullResult[];

  // 액션
  pullSingle: (
    spendGold: (amount: number) => boolean
  ) => PullResult | null;
  pullTen: (
    spendGold: (amount: number) => boolean
  ) => PullResult[] | null;
  upgradeHeroStar: (heroId: string) => boolean;
  setDeckSlot: (slotIndex: number, heroId: string | null) => void;
  useActiveSkill: (slotIndex: number) => SkillActivation | null;
  updateCooldowns: (deltaMs: number) => void;
  resetGachaState: () => void;

  // 영웅 배치/회수
  deployHero: (heroId: string, x: number, y: number, slotId: string | null) => DeployedHero | null;
  recallHero: (instanceId: string) => void;
  recallAllHeroes: () => void;
  updateDeployedHeroes: (deltaMs: number) => void;

  // 헬퍼
  getHeroWithStats: (heroId: string) => { def: HeroDefinition; owned: OwnedHero; stats: ComputedStats } | null;
  getDeckHeroWithStats: (slotIndex: number) => { def: HeroDefinition; owned: OwnedHero; stats: ComputedStats } | null;
  canDeployHero: (heroId: string) => boolean;

  // 디버그/테스트용
  addTestHeroes: () => void;
  addHero: (heroId: string, stars?: number) => void;
  getDebugInfo: () => {
    heroCatalogLength: number;
    ownedHeroesCount: number;
    pityCounter: number;
    softPityProgress: number;
    lastDrawResults: PullResult[];
    deployedHeroesCount: number;
    invariantErrors: string[];
  };
  runInvariantChecks: () => { valid: boolean; errors: string[] };
}

export interface SkillActivation {
  heroId: string;
  skillId: string;
  effect: import("../types").SkillEffect;
}

// ============================================
// 가챠 로직
// ============================================

function calculateGrade(gachaState: GachaState): HeroGrade {
  const rng = getGachaRNG();
  const { pullsSinceLastSS } = gachaState;

  // 하드 천장 체크 (79회 이후 = 80회째 확정)
  if (pullsSinceLastSS >= PITY_CONFIG.hardPity - 1) {
    debugLog("Hard pity reached!", { pullsSinceLastSS });
    return "SS";
  }

  // 소프트 천장 확률 증가
  let ssProb = GRADE_PROBABILITIES.SS;
  if (pullsSinceLastSS >= PITY_CONFIG.softPityStart) {
    const extraPulls = pullsSinceLastSS - PITY_CONFIG.softPityStart;
    ssProb += extraPulls * PITY_CONFIG.softPityIncrement;
    debugLog("Soft pity active", { ssProb, extraPulls });
  }

  // 확률 계산
  const roll = rng.next();
  let cumulative = 0;

  // SS 먼저 체크
  cumulative += ssProb;
  if (roll < cumulative) {
    debugLog("Grade roll", { roll, grade: "SS", cumulative });
    return "SS";
  }

  // S
  cumulative += GRADE_PROBABILITIES.S;
  if (roll < cumulative) {
    debugLog("Grade roll", { roll, grade: "S", cumulative });
    return "S";
  }

  // A
  cumulative += GRADE_PROBABILITIES.A;
  if (roll < cumulative) {
    debugLog("Grade roll", { roll, grade: "A", cumulative });
    return "A";
  }

  // B
  cumulative += GRADE_PROBABILITIES.B;
  if (roll < cumulative) {
    debugLog("Grade roll", { roll, grade: "B", cumulative });
    return "B";
  }

  // 나머지는 C
  debugLog("Grade roll", { roll, grade: "C", cumulative });
  return "C";
}

function performPull(
  gachaState: GachaState,
  ownedHeroes: OwnedHero[],
  guaranteeAOrHigher: boolean = false
): { result: PullResult; newGachaState: GachaState; newOwnedHeroes: OwnedHero[] } | null {
  const rng = getGachaRNG();
  let grade = calculateGrade(gachaState);

  // 10연차 A 이상 보장
  if (guaranteeAOrHigher && !["A", "S", "SS"].includes(grade)) {
    const aOrHigher: HeroGrade[] = ["A", "S", "SS"];
    grade = rng.pick(aOrHigher);
    debugLog("Guaranteed A+ applied", { grade });
  }

  // 해당 등급 영웅 풀 가져오기
  const heroesOfGrade = getHeroesByGrade(grade);

  // 안전성 체크: 영웅 풀이 비어있으면 에러
  if (!heroesOfGrade || heroesOfGrade.length === 0) {
    console.error(`[HeroStore] No heroes found for grade ${grade}!`);
    debugLog("ERROR: Empty hero pool!", { grade, heroesOfGrade });
    return null;
  }

  // 랜덤 영웅 선택
  const selectedHero = rng.pick(heroesOfGrade);

  // 선택된 영웅이 없으면 에러
  if (!selectedHero) {
    console.error(`[HeroStore] Failed to select hero from grade ${grade}`);
    debugLog("ERROR: Hero selection failed!", { grade, heroesOfGrade });
    return null;
  }

  debugLog("Hero selected", {
    grade,
    heroId: selectedHero.id,
    heroName: selectedHero.name,
    poolSize: heroesOfGrade.length
  });

  // 신규 여부 확인
  const existingIndex = ownedHeroes.findIndex(
    (h) => h.heroId === selectedHero.id
  );
  const isNew = existingIndex === -1;

  // 새 소유 영웅 배열 생성
  const newOwnedHeroes = [...ownedHeroes];
  let shardsGained = 0;

  if (isNew) {
    newOwnedHeroes.push({
      heroId: selectedHero.id,
      stars: 1,
      shards: 0,
      level: 1,
    });
    debugLog("New hero added!", { heroId: selectedHero.id });
  } else {
    // 중복 - 조각 지급
    shardsGained = DUPLICATE_SHARDS[grade];
    newOwnedHeroes[existingIndex] = {
      ...newOwnedHeroes[existingIndex],
      shards: newOwnedHeroes[existingIndex].shards + shardsGained,
    };
    debugLog("Duplicate hero - shards gained", { heroId: selectedHero.id, shardsGained });
  }

  // 가챠 상태 업데이트
  const isPity = gachaState.pullsSinceLastSS >= PITY_CONFIG.softPityStart;
  const newGachaState: GachaState = {
    totalPulls: gachaState.totalPulls + 1,
    pullsSinceLastSS: grade === "SS" ? 0 : gachaState.pullsSinceLastSS + 1,
    pullsSinceLastS:
      grade === "S" || grade === "SS" ? 0 : gachaState.pullsSinceLastS + 1,
  };

  return {
    result: {
      hero: selectedHero,
      isNew,
      shardsGained,
      isPity: isPity && grade === "SS",
    },
    newGachaState,
    newOwnedHeroes,
  };
}

// ============================================
// 스토어 생성
// ============================================

const emptyDeckSlot = (): DeckSlot => ({ heroId: null, cooldownRemaining: 0 });

export const useHeroStore = create<HeroStoreState>()(
  persist(
    (set, get) => ({
      ownedHeroes: [],
      gachaState: {
        totalPulls: 0,
        pullsSinceLastSS: 0,
        pullsSinceLastS: 0,
      },
      deck: [emptyDeckSlot(), emptyDeckSlot(), emptyDeckSlot()],
      deployedHeroes: [],
      skillCooldowns: {},
      lastDrawResults: [],

      pullSingle: (spendGold) => {
        debugLog("pullSingle called", { gachaCost: GACHA_COST });

        // 골드 차감 시도
        const spendResult = spendGold(GACHA_COST);
        debugLog("spendGold result", { success: spendResult });

        if (!spendResult) {
          debugLog("Not enough gold for single pull");
          return null;
        }

        const { gachaState, ownedHeroes, lastDrawResults } = get();
        debugLog("Current state", {
          totalPulls: gachaState.totalPulls,
          pullsSinceLastSS: gachaState.pullsSinceLastSS,
          ownedHeroesCount: ownedHeroes.length
        });

        const pullResult = performPull(gachaState, ownedHeroes);

        if (!pullResult) {
          debugLog("ERROR: performPull returned null!");
          return null;
        }

        const { result, newGachaState, newOwnedHeroes } = pullResult;

        // 디버그 결과 저장 (최대 10개)
        const newLastDrawResults = [result, ...lastDrawResults].slice(0, 10);

        set({
          gachaState: newGachaState,
          ownedHeroes: newOwnedHeroes,
          lastDrawResults: newLastDrawResults,
        });

        debugLog("pullSingle completed!", {
          hero: result.hero.name,
          grade: result.hero.grade,
          isNew: result.isNew
        });

        return result;
      },

      pullTen: (spendGold) => {
        debugLog("pullTen called", { gachaCost: GACHA_10_COST });

        const spendResult = spendGold(GACHA_10_COST);
        debugLog("spendGold result", { success: spendResult });

        if (!spendResult) {
          debugLog("Not enough gold for 10-pull");
          return null;
        }

        let currentGachaState = get().gachaState;
        let currentOwnedHeroes = [...get().ownedHeroes];
        const results: PullResult[] = [];

        for (let i = 0; i < 10; i++) {
          const isLast = i === 9;
          const pullResult = performPull(
            currentGachaState,
            currentOwnedHeroes,
            isLast // 마지막은 A 이상 보장
          );

          if (!pullResult) {
            debugLog(`ERROR: performPull returned null at index ${i}!`);
            continue; // 다음 뽑기 시도
          }

          const { result, newGachaState, newOwnedHeroes } = pullResult;
          results.push(result);
          currentGachaState = newGachaState;
          currentOwnedHeroes = newOwnedHeroes;
        }

        if (results.length === 0) {
          debugLog("ERROR: All pulls failed!");
          return null;
        }

        // 디버그 결과 저장
        const { lastDrawResults } = get();
        const newLastDrawResults = [...results, ...lastDrawResults].slice(0, 10);

        set({
          gachaState: currentGachaState,
          ownedHeroes: currentOwnedHeroes,
          lastDrawResults: newLastDrawResults,
        });

        debugLog("pullTen completed!", {
          resultsCount: results.length,
          grades: results.map(r => r.hero.grade)
        });

        return results;
      },

      upgradeHeroStar: (heroId) => {
        const { ownedHeroes } = get();
        const heroIndex = ownedHeroes.findIndex((h) => h.heroId === heroId);
        if (heroIndex === -1) return false;

        const hero = ownedHeroes[heroIndex];
        if (hero.stars >= 5) return false; // 이미 최대

        const cost = STAR_UPGRADE_COSTS[hero.stars];
        if (hero.shards < cost) return false; // 조각 부족

        const newOwnedHeroes = [...ownedHeroes];
        newOwnedHeroes[heroIndex] = {
          ...hero,
          stars: hero.stars + 1,
          shards: hero.shards - cost,
        };

        set({ ownedHeroes: newOwnedHeroes });
        return true;
      },

      setDeckSlot: (slotIndex, heroId) => {
        if (slotIndex < 0 || slotIndex > 2) return;

        const { deck, ownedHeroes } = get();

        // heroId가 있으면 소유 확인
        if (heroId) {
          const owns = ownedHeroes.some((h) => h.heroId === heroId);
          if (!owns) return;

          // 이미 다른 슬롯에 있으면 제거
          const newDeck = deck.map((slot) => {
            if (slot.heroId === heroId) {
              return emptyDeckSlot();
            }
            return slot;
          }) as Deck;

          newDeck[slotIndex] = { heroId, cooldownRemaining: 0 };
          set({ deck: newDeck });
        } else {
          // 슬롯 비우기
          const newDeck = [...deck] as Deck;
          newDeck[slotIndex] = emptyDeckSlot();
          set({ deck: newDeck });
        }
      },

      useActiveSkill: (slotIndex) => {
        const { deck, skillCooldowns, ownedHeroes } = get();
        const slot = deck[slotIndex];
        if (!slot.heroId) return null;

        // 쿨다운 체크
        const currentCooldown = skillCooldowns[slot.heroId] || 0;
        if (currentCooldown > 0) return null;

        // 영웅 정보 가져오기
        const heroDef = getHeroById(slot.heroId);
        if (!heroDef) return null;

        // 별 수에 따른 쿨다운 감소 (1성 기본, 5성 20% 감소)
        const owned = ownedHeroes.find((h) => h.heroId === slot.heroId);
        const starBonus = owned ? 1 - (owned.stars - 1) * 0.05 : 1;
        const adjustedCooldown = Math.floor(
          heroDef.activeSkill.cooldown * starBonus
        );

        // 쿨다운 설정
        set({
          skillCooldowns: {
            ...skillCooldowns,
            [slot.heroId]: adjustedCooldown,
          },
        });

        return {
          heroId: slot.heroId,
          skillId: heroDef.activeSkill.id,
          effect: heroDef.activeSkill.effect,
        };
      },

      updateCooldowns: (deltaMs) => {
        const { skillCooldowns } = get();
        const deltaSec = deltaMs / 1000;
        const newCooldowns: Record<string, number> = {};

        for (const [heroId, remaining] of Object.entries(skillCooldowns)) {
          const newVal = remaining - deltaSec;
          if (newVal > 0) {
            newCooldowns[heroId] = newVal;
          }
        }

        set({ skillCooldowns: newCooldowns });
      },

      resetGachaState: () => {
        set({
          gachaState: {
            totalPulls: 0,
            pullsSinceLastSS: 0,
            pullsSinceLastS: 0,
          },
          lastDrawResults: [],
        });
      },

      addHero: (heroId, stars = 1) => {
        const { ownedHeroes } = get();
        const existingIndex = ownedHeroes.findIndex((h) => h.heroId === heroId);

        if (existingIndex === -1) {
          // 새 영웅 추가
          set({
            ownedHeroes: [
              ...ownedHeroes,
              { heroId, stars, shards: 0, level: 1 },
            ],
          });
        }
      },

      addTestHeroes: () => {
        // SS급 2명, S급 3명 추가
        const testHeroIds = [
          "warren_buffett",
          "peter_lynch",
          "ray_dalio",
          "cathie_wood",
          "george_soros",
        ];

        const { ownedHeroes } = get();
        const newHeroes = testHeroIds
          .filter((id) => !ownedHeroes.some((h) => h.heroId === id))
          .map((heroId) => ({
            heroId,
            stars: 1,
            shards: 0,
            level: 1,
          }));

        if (newHeroes.length > 0) {
          set({ ownedHeroes: [...ownedHeroes, ...newHeroes] });
        }
      },

      // ============================================
      // 영웅 배치/회수
      // ============================================

      deployHero: (heroId, x, y, slotId) => {
        const { deployedHeroes, ownedHeroes, deck } = get();

        // 배치 가능 여부 확인
        if (!get().canDeployHero(heroId)) {
          debugLog("Cannot deploy hero", { heroId, reason: "conditions not met" });
          return null;
        }

        // 영웅 정보 가져오기
        const heroDef = getHeroById(heroId);
        const owned = ownedHeroes.find(h => h.heroId === heroId);
        if (!heroDef || !owned) {
          debugLog("Hero not found", { heroId });
          return null;
        }

        // 스탯 계산
        const stats = computeHeroStats(heroDef, owned.stars, owned.level);

        // 새 배치 영웅 생성
        const newDeployed: DeployedHero = {
          instanceId: `hero-${heroId}-${Date.now()}`,
          heroId,
          x,
          y,
          computedStats: stats,
          lastAttackTime: 0,
          targetId: null,
          slotId,
        };

        set({ deployedHeroes: [...deployedHeroes, newDeployed] });
        debugLog("Hero deployed", { heroId, instanceId: newDeployed.instanceId });

        return newDeployed;
      },

      recallHero: (instanceId) => {
        const { deployedHeroes } = get();
        set({
          deployedHeroes: deployedHeroes.filter(h => h.instanceId !== instanceId),
        });
        debugLog("Hero recalled", { instanceId });
      },

      recallAllHeroes: () => {
        set({ deployedHeroes: [] });
        debugLog("All heroes recalled");
      },

      updateDeployedHeroes: (deltaMs) => {
        // 배치된 영웅의 쿨다운/상태 업데이트 (게임 루프에서 호출)
        // 실제 공격 로직은 useGameStore에서 처리
        const { deployedHeroes } = get();
        if (deployedHeroes.length === 0) return;

        // 여기서는 상태 동기화만 처리
        // 공격 로직은 gameStore.updateGame에서 처리
      },

      // ============================================
      // 헬퍼 함수
      // ============================================

      getHeroWithStats: (heroId) => {
        const { ownedHeroes } = get();
        const heroDef = getHeroById(heroId);
        const owned = ownedHeroes.find(h => h.heroId === heroId);

        if (!heroDef || !owned) return null;

        const stats = computeHeroStats(heroDef, owned.stars, owned.level);
        return { def: heroDef, owned, stats };
      },

      getDeckHeroWithStats: (slotIndex) => {
        const { deck } = get();
        if (slotIndex < 0 || slotIndex > 2) return null;

        const slot = deck[slotIndex];
        if (!slot.heroId) return null;

        return get().getHeroWithStats(slot.heroId);
      },

      canDeployHero: (heroId) => {
        const { deployedHeroes, ownedHeroes, deck } = get();

        // 1. 소유하고 있는지 확인
        const owns = ownedHeroes.some(h => h.heroId === heroId);
        if (!owns) return false;

        // 2. 덱에 편성되어 있는지 확인
        const inDeck = deck.some(slot => slot.heroId === heroId);
        if (!inDeck) return false;

        // 3. 이미 배치되어 있는지 확인
        const alreadyDeployed = deployedHeroes.some(h => h.heroId === heroId);
        if (alreadyDeployed) return false;

        // 4. 최대 배치 수 확인
        if (deployedHeroes.length >= MAX_DEPLOYED_HEROES) return false;

        return true;
      },

      // ============================================
      // 디버그/테스트용
      // ============================================

      getDebugInfo: () => {
        const { gachaState, ownedHeroes, lastDrawResults, deployedHeroes } = get();
        const invariantResult = get().runInvariantChecks();

        return {
          heroCatalogLength: HEROES.length,
          ownedHeroesCount: ownedHeroes.length,
          pityCounter: gachaState.pullsSinceLastSS,
          softPityProgress: Math.max(0, gachaState.pullsSinceLastSS - PITY_CONFIG.softPityStart),
          lastDrawResults,
          deployedHeroesCount: deployedHeroes.length,
          invariantErrors: invariantResult.errors,
        };
      },

      runInvariantChecks: () => {
        const errors: string[] = [];

        // 1. 희귀도 설정 검증
        const rarityCheck = checkRarityInvariants();
        if (!rarityCheck.valid) {
          errors.push(...rarityCheck.errors);
        }

        // 2. 영웅 풀 검증
        const heroPoolCheck = checkHeroPoolInvariants();
        if (!heroPoolCheck.valid) {
          errors.push(...heroPoolCheck.errors);
        }

        // 3. 현재 상태 검증
        const { ownedHeroes, deck, deployedHeroes } = get();

        // 덱에 있는 영웅이 실제로 소유 중인지 확인
        for (const slot of deck) {
          if (slot.heroId) {
            const owns = ownedHeroes.some(h => h.heroId === slot.heroId);
            if (!owns) {
              errors.push(`덱 슬롯의 영웅 ${slot.heroId}을(를) 소유하고 있지 않습니다`);
            }
          }
        }

        // 배치된 영웅이 덱에 있는지 확인
        for (const deployed of deployedHeroes) {
          const inDeck = deck.some(slot => slot.heroId === deployed.heroId);
          if (!inDeck) {
            errors.push(`배치된 영웅 ${deployed.heroId}이(가) 덱에 없습니다`);
          }
        }

        if (errors.length > 0 && isDev) {
          console.warn("[HeroStore] Invariant check failed:", errors);
        }

        return {
          valid: errors.length === 0,
          errors,
        };
      },
    }),
    {
      name: "hero-gacha-storage",
      version: 2,
      partialize: (state) => ({
        // persist에서 제외할 항목: deployedHeroes (게임 상태는 매번 리셋)
        ownedHeroes: state.ownedHeroes,
        gachaState: state.gachaState,
        deck: state.deck,
        // deployedHeroes는 저장하지 않음
      }),
      migrate: (persistedState, version) => {
        // 버전 1 → 2 마이그레이션
        const state = persistedState as {
          ownedHeroes?: OwnedHero[];
          gachaState?: GachaState;
          deck?: Deck;
        };

        // partialize에서 저장한 필드만 반환
        return {
          ownedHeroes: state.ownedHeroes ?? [],
          gachaState: state.gachaState ?? {
            pityCount: 0,
            totalDraws: 0,
            lastSRarity: null,
            lastSSRarity: null,
          },
          deck: state.deck ?? { heroIds: [] },
        };
      },
    }
  )
);
