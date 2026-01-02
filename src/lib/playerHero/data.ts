/**
 * 플레이어 영웅 데이터 정의
 *
 * 전사/궁수/마법사 3종
 */

import type { HeroDefinition, HeroClass } from "./types";

// ============================================
// 전사 (Warrior)
// ============================================

export const WARRIOR: HeroDefinition = {
  id: "warrior",
  class: "warrior",
  name: "전사",
  nameEn: "Warrior",
  description: "근접 전투의 달인. 높은 HP와 강력한 근접 공격.",
  icon: "⚔️",
  color: "#E74C3C",

  baseHp: 150,
  baseDamage: 15,
  baseSpeed: 180,
  attackRange: 50,
  attackSpeed: 800,

  skills: [
    // Q: 돌진
    {
      id: "warrior_q",
      name: "돌진",
      description: "전방으로 돌진하며 경로의 적에게 피해",
      key: "Q",
      cooldown: 5,
      damage: 25,
      effect: { type: "dash", distance: 120, damage: 25 },
    },
    // W: 회전베기
    {
      id: "warrior_w",
      name: "회전베기",
      description: "주변 모든 적에게 광역 피해",
      key: "W",
      cooldown: 8,
      damage: 35,
      effect: { type: "aoe", radius: 80, damage: 35 },
    },
    // E: 처단
    {
      id: "warrior_e",
      name: "처단",
      description: "강력한 일격. HP 30% 이하 적에게 2배 피해",
      key: "E",
      cooldown: 12,
      damage: 50,
      effect: { type: "execute", damage: 50, bonusThreshold: 0.3 },
    },
  ],
};

// ============================================
// 궁수 (Archer)
// ============================================

export const ARCHER: HeroDefinition = {
  id: "archer",
  class: "archer",
  name: "궁수",
  nameEn: "Archer",
  description: "원거리 사격 전문가. 빠른 공격과 유연한 움직임.",
  icon: "🏹",
  color: "#27AE60",

  baseHp: 100,
  baseDamage: 12,
  baseSpeed: 220,
  attackRange: 200,
  attackSpeed: 600,

  skills: [
    // Q: 연사
    {
      id: "archer_q",
      name: "연사",
      description: "빠르게 3발 연속 발사",
      key: "Q",
      cooldown: 4,
      damage: 10,
      effect: { type: "multishot", count: 3, damage: 10 },
    },
    // W: 관통화살
    {
      id: "archer_w",
      name: "관통화살",
      description: "일직선으로 모든 적을 관통하는 화살",
      key: "W",
      cooldown: 7,
      damage: 20,
      effect: { type: "piercing", length: 300, damage: 20 },
    },
    // E: 덫
    {
      id: "archer_e",
      name: "덫",
      description: "바닥에 덫 설치. 30초간 지속되며 적이 밟으면 폭발하여 큰 피해",
      key: "E",
      cooldown: 15,
      damage: 80,
      effect: { type: "trap", duration: 30, damage: 80, explosionRadius: 60 },
    },
  ],
};

// ============================================
// 마법사 (Mage)
// ============================================

export const MAGE: HeroDefinition = {
  id: "mage",
  class: "mage",
  name: "마법사",
  nameEn: "Mage",
  description: "강력한 마법 공격. 광역 피해와 군중 제어.",
  icon: "🔮",
  color: "#9B59B6",

  baseHp: 80,
  baseDamage: 18,
  baseSpeed: 160,
  attackRange: 180,
  attackSpeed: 1000,

  skills: [
    // Q: 화염구
    {
      id: "mage_q",
      name: "화염구",
      description: "폭발하는 화염구. 범위 피해",
      key: "Q",
      cooldown: 3,
      damage: 30,
      effect: { type: "fireball", radius: 60, damage: 30 },
    },
    // W: 냉기장
    {
      id: "mage_w",
      name: "냉기장",
      description: "냉기 장판 생성. 4초간 적 40% 감속",
      key: "W",
      cooldown: 10,
      effect: { type: "frostzone", radius: 100, duration: 4, slowPercent: 0.4 },
    },
    // E: 메테오
    {
      id: "mage_e",
      name: "메테오",
      description: "1초 후 대형 메테오 낙하. 큰 범위 피해",
      key: "E",
      cooldown: 18,
      damage: 80,
      effect: { type: "meteor", radius: 120, damage: 80, delay: 1 },
    },
  ],
};

// ============================================
// 전체 영웅 목록
// ============================================

export const ALL_HEROES: HeroDefinition[] = [WARRIOR, ARCHER, MAGE];

// ============================================
// 헬퍼 함수
// ============================================

export function getHeroByClass(heroClass: HeroClass): HeroDefinition | undefined {
  return ALL_HEROES.find((h) => h.class === heroClass);
}

export function getHeroById(id: string): HeroDefinition | undefined {
  return ALL_HEROES.find((h) => h.id === id);
}
