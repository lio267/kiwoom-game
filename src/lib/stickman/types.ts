/**
 * 스틱맨 유닛 시스템 - 타입 정의
 *
 * 길(path) 위에서 적을 공격하는 근접 유닛
 */

// ============================================
// 스틱맨 상태
// ============================================

/** 스틱맨 행동 상태 */
export type StickmanState = "idle" | "walk" | "move" | "attack" | "dead";

/** 스틱맨 방향 (4방향) */
export type StickmanFacing = "up" | "down" | "left" | "right";

/** 스틱맨 업그레이드 레벨 */
export type StickmanUpgradeLevel = 0 | 1 | 2 | 3;

// ============================================
// 스틱맨 유닛
// ============================================

export interface StickmanUnit {
  id: string;
  /** 현재 위치 */
  x: number;
  y: number;
  /** 현재 상태 */
  state: StickmanState;
  /** 바라보는 방향 (4방향) */
  facing: StickmanFacing;
  /** 체력 */
  hp: number;
  maxHp: number;
  /** 공격력 */
  damage: number;
  /** 공격 범위 (근접) */
  range: number;
  /** 공격 속도 (ms) */
  attackSpeed: number;
  /** 이동 속도 */
  moveSpeed: number;
  /** 현재 타겟 적 ID */
  targetEnemyId: string | null;
  /** 마지막 공격 시간 */
  lastAttackTime: number;
  /** 칼 휘두르기 진행도 (0~1) */
  swingProgress: number;
  /** 칼 휘두르기 중인지 */
  isSwinging: boolean;
  /** 현재 이동 중인 웨이포인트 인덱스 */
  waypointIndex: number;
  /** 사망 시간 (쿨다운 계산용) */
  deathTime: number | null;
  /** 애니메이션 프레임 (0~1, 누적 타이머 기반) */
  animFrame: number;
  /** 애니메이션 타이머 (ms 누적) */
  animTimer: number;
}

// ============================================
// 스틱맨 설정
// ============================================

export interface StickmanConfig {
  /** 기본 체력 */
  baseHp: number;
  /** 기본 공격력 */
  baseDamage: number;
  /** 기본 공격 범위 */
  baseRange: number;
  /** 기본 공격 속도 (ms) */
  baseAttackSpeed: number;
  /** 기본 이동 속도 */
  baseMoveSpeed: number;
  /** 소환 쿨다운 (ms) */
  summonCooldown: number;
  /** 칼 휘두르기 시간 (ms) */
  swingDuration: number;
  /** 데미지 적용 타이밍 (swingProgress 0~1 중) */
  damageApplyAt: number;
}

export const STICKMAN_BASE_CONFIG: StickmanConfig = {
  baseHp: 120,          // 100 → 120 (RPG: 더 튼튼하게)
  baseDamage: 30,       // 25 → 30 (RPG: 더 강하게)
  baseRange: 45,        // 40 → 45 (약간 넓은 범위)
  baseAttackSpeed: 700, // 800 → 700 (0.7초당 1회 - 더 빠르게)
  baseMoveSpeed: 70,    // 60 → 70 (더 빠르게 이동)
  summonCooldown: 15000, // 20초 → 15초 (더 자주 소환 가능!)
  swingDuration: 220,   // 250 → 220 (더 빠른 스윙)
  damageApplyAt: 0.5,   // 중간에 데미지
};

// ============================================
// 업그레이드 설정
// ============================================

export interface StickmanUpgrade {
  name: string;
  cost: number;
  hpBonus: number;
  damageBonus: number;
  description: string;
}

export const STICKMAN_UPGRADES: Record<StickmanUpgradeLevel, StickmanUpgrade> = {
  0: {
    name: "기본",
    cost: 0,
    hpBonus: 0,
    damageBonus: 0,
    description: "기본 스틱맨",
  },
  1: {
    name: "수련병",
    cost: 80,             // 100 → 80 (더 쉽게 업그레이드)
    hpBonus: 40,          // 30 → 40 (더 큰 보너스)
    damageBonus: 15,      // 10 → 15
    description: "체력 +40, 공격력 +15",
  },
  2: {
    name: "전사",
    cost: 180,            // 250 → 180 (가격 인하)
    hpBonus: 90,          // 70 → 90 (더 큰 보너스)
    damageBonus: 35,      // 25 → 35
    description: "체력 +90, 공격력 +35",
  },
  3: {
    name: "영웅",
    cost: 350,            // 500 → 350 (가격 인하)
    hpBonus: 180,         // 150 → 180 (최종 보너스 증가)
    damageBonus: 70,      // 50 → 70
    description: "체력 +180, 공격력 +70",
  },
};

// ============================================
// 스토어 상태
// ============================================

export interface StickmanStoreState {
  /** 현재 필드의 스틱맨 (최대 1) */
  activeStickman: StickmanUnit | null;
  /** 업그레이드 레벨 */
  upgradeLevel: StickmanUpgradeLevel;
  /** 소환 가능 시점 */
  canSummonAt: number;
  /** 총 처치 수 (통계) */
  totalKills: number;
  /** 총 데미지 (통계) */
  totalDamageDealt: number;
}

// ============================================
// 렌더링 파라미터
// ============================================

export interface StickmanRenderParams {
  x: number;
  y: number;
  /** 이동 방향 (1 = 오른쪽, -1 = 왼쪽) - 레거시 호환 */
  facing: 1 | -1;
  /** 4방향 facing */
  facing4: StickmanFacing;
  /** 칼 스윙 각도 (-60 ~ +60) */
  swordAngle: number;
  /** 체력 비율 (0~1) */
  hpRatio: number;
  /** 상태 */
  state: StickmanState;
  /** 애니메이션 프레임 (0~1) */
  animFrame: number;
  /** 하이라이트 색상 (선택 시) */
  highlightColor?: string;
}

// ============================================
// 유틸리티
// ============================================

/** 스윙 진행도를 각도로 변환 */
export function swingProgressToAngle(progress: number): number {
  // 0 → -60°, 0.5 → 0°, 1 → +60°
  return -60 + progress * 120;
}

/** 두 점 사이 거리 */
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/** 고유 ID 생성 */
export function generateStickmanId(): string {
  return `stickman-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
