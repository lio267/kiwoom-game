/**
 * 플레이어 영웅 타입 정의
 *
 * 전사/궁수/마법사 3종 클래스
 */

// ============================================
// 영웅 클래스
// ============================================

export type HeroClass = "warrior" | "archer" | "mage";

// ============================================
// 스킬 정의
// ============================================

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  key: "Q" | "W" | "E";
  cooldown: number; // 초
  manaCost?: number; // 마나 비용 (선택)
  damage?: number;
  range?: number;
  duration?: number; // 지속시간 (초)
  effect: SkillEffectType;
}

export type SkillEffectType =
  | { type: "dash"; distance: number; damage: number }
  | { type: "aoe"; radius: number; damage: number }
  | { type: "execute"; damage: number; bonusThreshold: number }
  | { type: "multishot"; count: number; damage: number }
  | { type: "piercing"; length: number; damage: number }
  | { type: "trap"; duration: number; slowPercent: number }
  | { type: "fireball"; radius: number; damage: number }
  | { type: "frostzone"; radius: number; duration: number; slowPercent: number }
  | { type: "meteor"; radius: number; damage: number; delay: number };

// ============================================
// 영웅 정의
// ============================================

export interface HeroDefinition {
  id: string;
  class: HeroClass;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  color: string;

  // 기본 스탯
  baseHp: number;
  baseDamage: number;
  baseSpeed: number; // 이동속도 (px/s)
  attackRange: number;
  attackSpeed: number; // 공격 간격 (ms)

  // 스킬
  skills: [SkillDefinition, SkillDefinition, SkillDefinition]; // Q, W, E
}

// ============================================
// 스킬 레벨 시스템
// ============================================

export interface SkillLevelState {
  level: number;
  totalInvested: number; // 총 투자 골드
}

export interface SkillLevels {
  Q: SkillLevelState;
  W: SkillLevelState;
  E: SkillLevelState;
}

// 스킬 레벨 업그레이드 결과
export interface SkillUpgradeResult {
  success: boolean;
  newLevel: number;
  goldSpent: number;
  damageIncrease: number;
  message?: string;
}

// ============================================
// 액션 시스템 (전투 잠금)
// ============================================

/** 영웅이 수행할 수 있는 액션 타입 */
export type ActionType =
  | "idle"
  | "moving"
  | "basic_attack"
  | "skill_Q"
  | "skill_W"
  | "skill_E";

/** 버퍼된 액션 (현재 액션 완료 후 실행) */
export interface BufferedAction {
  type: "basic_attack" | "skill_Q" | "skill_W" | "skill_E";
  timestamp: number;
}

/** 현재 실행 중인 액션 상태 */
export interface ActiveAction {
  type: ActionType;
  startTime: number;
  duration: number; // ms
  /** 대시 스킬용: 시작/목표 위치 */
  startX?: number;
  startY?: number;
  targetX?: number;
  targetY?: number;
  /** 회전 스킬용: 시작/목표 각도 */
  startRotation?: number;
  targetRotation?: number;
  /** 데미지 적용 여부 */
  damageApplied?: boolean;
  /** 방향 (facing direction) */
  direction?: number; // radians
}

/** 액션별 설정 */
export interface ActionConfig {
  duration: number; // ms
  damageFrame: number; // 데미지 적용 시점 (0-1, 애니메이션 진행률)
  canMove: boolean;
  canRotate: boolean;
}

/** 전사 액션 설정 */
export const WARRIOR_ACTION_CONFIGS: Record<string, ActionConfig> = {
  basic_attack: {
    duration: 300,
    damageFrame: 0.5, // 50% 시점에 데미지
    canMove: false,
    canRotate: false,
  },
  skill_Q: {
    // 대시
    duration: 250,
    damageFrame: 0.5, // 대시 중간에 데미지
    canMove: false, // 자동 이동
    canRotate: false,
  },
  skill_W: {
    // 회전베기
    duration: 400,
    damageFrame: 0.5,
    canMove: false,
    canRotate: false,
  },
  skill_E: {
    // 처단
    duration: 350,
    damageFrame: 0.6, // 60% 시점에 강한 일격
    canMove: false,
    canRotate: false,
  },
};

/** 궁수 액션 설정 */
export const ARCHER_ACTION_CONFIGS: Record<string, ActionConfig> = {
  basic_attack: {
    duration: 250, // 빠른 기본 공격
    damageFrame: 0.4,
    canMove: false,
    canRotate: false,
  },
  skill_Q: {
    // 연사 (3발)
    duration: 500, // 전체 연사 시간
    damageFrame: 0.2, // 첫 발사 시점 (이후 0.5, 0.8에 추가 발사)
    canMove: false,
    canRotate: false,
  },
  skill_W: {
    // 관통화살
    duration: 350, // 조준 + 발사
    damageFrame: 0.7, // 발사 시점
    canMove: false,
    canRotate: false,
  },
  skill_E: {
    // 덫 설치
    duration: 300, // 빠른 설치
    damageFrame: 0.5,
    canMove: false,
    canRotate: false,
  },
};

/** 마법사 액션 설정 */
export const MAGE_ACTION_CONFIGS: Record<string, ActionConfig> = {
  basic_attack: {
    duration: 400, // 느린 캐스팅
    damageFrame: 0.6,
    canMove: false,
    canRotate: false,
  },
  skill_Q: {
    // 화염구 - 전방 폭발
    duration: 400,
    damageFrame: 0.6, // 화염구 발사 시점
    canMove: false,
    canRotate: false,
  },
  skill_W: {
    // 냉기장 - 장판 설치
    duration: 500,
    damageFrame: 0.5, // 장판 생성 시점
    canMove: false,
    canRotate: false,
  },
  skill_E: {
    // 메테오 - 1초 딜레이 후 폭발
    duration: 600, // 캐스팅 시간 (폭발은 별도 딜레이)
    damageFrame: 0.4, // 마커 표시 시점
    canMove: false,
    canRotate: false,
  },
};

// ============================================
// 플레이어 영웅 상태
// ============================================

export interface PlayerHeroState {
  // 선택된 영웅
  heroClass: HeroClass | null;

  // 위치
  x: number;
  y: number;

  // HP
  hp: number;
  maxHp: number;

  // 스킬 쿨다운 (남은 시간, 초)
  skillCooldowns: {
    Q: number;
    W: number;
    E: number;
  };

  // 스킬 레벨
  skillLevels: SkillLevels;

  // 상태
  isAlive: boolean;
  isCasting: boolean; // 스킬 시전 중 (legacy, actionState로 대체)

  // 이동 방향 (WASD)
  moveDirection: {
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;
  };

  // 마지막 공격 시간
  lastAttackTime: number;

  // 타겟 (자동 공격용)
  targetId: string | null;

  // ============================================
  // 액션 잠금 시스템
  // ============================================

  /** 현재 실행 중인 액션 */
  activeAction: ActiveAction | null;

  /** 버퍼된 다음 액션 (현재 액션 완료 후 실행) */
  bufferedAction: BufferedAction | null;

  /** 영웅이 바라보는 방향 (radians, 0 = 오른쪽, PI/2 = 아래) */
  facingDirection: number;

  /** 현재 회전 각도 (회전 스킬용, degrees) */
  rotation: number;
}

// ============================================
// 스킬 이펙트 (렌더링용)
// ============================================

export interface SkillVisualEffect {
  id: string;
  type: string;
  x: number;
  y: number;
  radius?: number;
  angle?: number;
  startTime: number;
  duration: number;
  color: string;
}

// ============================================
// 발사체 (원거리 공격)
// ============================================

export interface HeroProjectile {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  type: "arrow" | "fireball" | "frostbolt";
  piercing?: boolean;
  hitEnemies?: string[]; // 관통 시 이미 맞은 적 ID
}

// ============================================
// 스킬 데미지 (게임 루프에서 처리)
// ============================================

export interface PendingSkillDamage {
  id: string;
  type: SkillEffectType["type"];
  x: number;
  y: number;
  damage: number;
  radius?: number;
  delay?: number; // meteor 등 지연 스킬용
  createdAt: number;
  processed: boolean;
  bonusThreshold?: number; // execute용
  slowPercent?: number; // 슬로우 효과
  slowDuration?: number; // 슬로우 지속시간
}
