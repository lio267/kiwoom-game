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
} from "../types";
import {
  GRADE_PROBABILITIES,
  DUPLICATE_SHARDS,
  STAR_UPGRADE_COSTS,
  PITY_CONFIG,
  GACHA_COST,
  GACHA_10_COST,
} from "../types";
import { HEROES, getHeroesByGrade, getHeroById } from "../data/heroes";
import { getGachaRNG } from "../rng";

// ============================================
// 스토어 타입 정의
// ============================================

interface HeroStoreState {
  // 소유 영웅
  ownedHeroes: OwnedHero[];

  // 가챠 상태
  gachaState: GachaState;

  // 덱 (최대 3명)
  deck: Deck;

  // 스킬 쿨다운 상태
  skillCooldowns: Record<string, number>; // heroId -> 남은 쿨다운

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

  // 테스트용
  addTestHeroes: () => void;
  addHero: (heroId: string, stars?: number) => void;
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

  // 하드 천장
  if (pullsSinceLastSS >= PITY_CONFIG.hardPity - 1) {
    return "SS";
  }

  // 소프트 천장 확률 증가
  let ssProb = GRADE_PROBABILITIES.SS;
  if (pullsSinceLastSS >= PITY_CONFIG.softPityStart) {
    const extraPulls = pullsSinceLastSS - PITY_CONFIG.softPityStart;
    ssProb += extraPulls * PITY_CONFIG.softPityIncrement;
  }

  // 확률 계산
  const roll = rng.next();
  let cumulative = 0;

  // SS 먼저 체크
  cumulative += ssProb;
  if (roll < cumulative) return "SS";

  // S
  cumulative += GRADE_PROBABILITIES.S;
  if (roll < cumulative) return "S";

  // A
  cumulative += GRADE_PROBABILITIES.A;
  if (roll < cumulative) return "A";

  // B
  cumulative += GRADE_PROBABILITIES.B;
  if (roll < cumulative) return "B";

  // 나머지는 C
  return "C";
}

function performPull(
  gachaState: GachaState,
  ownedHeroes: OwnedHero[],
  guaranteeAOrHigher: boolean = false
): { result: PullResult; newGachaState: GachaState; newOwnedHeroes: OwnedHero[] } {
  const rng = getGachaRNG();
  let grade = calculateGrade(gachaState);

  // 10연차 A 이상 보장
  if (guaranteeAOrHigher && !["A", "S", "SS"].includes(grade)) {
    const aOrHigher: HeroGrade[] = ["A", "S", "SS"];
    grade = rng.pick(aOrHigher);
  }

  // 해당 등급 영웅 중 랜덤 선택
  const heroesOfGrade = getHeroesByGrade(grade);
  const selectedHero = rng.pick(heroesOfGrade);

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
  } else {
    // 중복 - 조각 지급
    shardsGained = DUPLICATE_SHARDS[grade];
    newOwnedHeroes[existingIndex] = {
      ...newOwnedHeroes[existingIndex],
      shards: newOwnedHeroes[existingIndex].shards + shardsGained,
    };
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
      skillCooldowns: {},

      pullSingle: (spendGold) => {
        if (!spendGold(GACHA_COST)) return null;

        const { gachaState, ownedHeroes } = get();
        const { result, newGachaState, newOwnedHeroes } = performPull(
          gachaState,
          ownedHeroes
        );

        set({
          gachaState: newGachaState,
          ownedHeroes: newOwnedHeroes,
        });

        return result;
      },

      pullTen: (spendGold) => {
        if (!spendGold(GACHA_10_COST)) return null;

        let currentGachaState = get().gachaState;
        let currentOwnedHeroes = [...get().ownedHeroes];
        const results: PullResult[] = [];

        for (let i = 0; i < 10; i++) {
          const isLast = i === 9;
          const { result, newGachaState, newOwnedHeroes } = performPull(
            currentGachaState,
            currentOwnedHeroes,
            isLast // 마지막은 A 이상 보장
          );
          results.push(result);
          currentGachaState = newGachaState;
          currentOwnedHeroes = newOwnedHeroes;
        }

        set({
          gachaState: currentGachaState,
          ownedHeroes: currentOwnedHeroes,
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
          const newDeck = deck.map((slot, i) => {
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
    }),
    {
      name: "hero-gacha-storage",
      version: 1,
    }
  )
);
