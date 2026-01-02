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
  | { type: "trap"; duration: number; damage: number; explosionRadius: number }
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

  // ============================================
  // 레벨 시스템
  // ============================================
  level: number;           // 현재 레벨 (1-255)
  exp: number;             // 현재 경험치
  totalExp: number;        // 누적 총 경험치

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
// 레벨 시스템
// ============================================

/** 최대 레벨 */
export const MAX_LEVEL = 255;

/** 마일스톤 레벨 간격 (10레벨마다 보너스) */
export const MILESTONE_INTERVAL = 10;

/** 레벨 상태 */
export interface HeroLevelState {
  level: number;          // 현재 레벨 (1-255)
  exp: number;            // 현재 경험치
  totalExp: number;       // 누적 총 경험치
}

/** 레벨에서 파생되는 보너스 스탯 */
export interface LevelBonusStats {
  bonusAtk: number;           // 추가 공격력
  bonusHp: number;            // 추가 체력
  skillDmgBonus: number;      // 스킬 데미지 보너스 (%)
  atkSpeedBonus: number;      // 공격속도 보너스 (ms 감소)
  critChance: number;         // 치명타 확률 (%)
  critDamage: number;         // 치명타 데미지 (%)
  cooldownReduction: number;  // 쿨타임 감소 (%)
}

/** 레벨업 결과 (모달 표시용) */
export interface LevelUpResult {
  previousLevel: number;
  newLevel: number;
  statChanges: {
    atk: number;
    hp: number;
    skillDmg: number;
    atkSpeed?: number;
    critChance?: number;
    critDamage?: number;
    cooldown?: number;
  };
  isMilestone: boolean;  // 10레벨 단위 보너스 여부
}

/** 직업별 성장 설정 */
export interface ClassGrowthConfig {
  // 레벨당 증가량
  hpPerLevel: number;
  atkPerLevel: number;
  skillDmgPerLevel: number;      // % 단위
  atkSpeedPerLevel: number;      // ms 감소
  critChancePerLevel: number;    // % 단위
  cooldownPerLevel: number;      // % 단위

  // 마일스톤 보너스 (10레벨마다)
  milestoneAtk: number;
  milestoneHp: number;
  milestoneSkillDmg: number;     // % 단위
  milestoneCritDamage: number;   // % 단위
  milestoneAtkSpeed: number;     // ms 감소
  milestoneCooldown: number;     // % 단위
}

/** 직업별 성장 설정 테이블 */
export const CLASS_GROWTH_CONFIGS: Record<HeroClass, ClassGrowthConfig> = {
  // ⚔️ 전사: 안정적, 평타 중심 성장
  warrior: {
    hpPerLevel: 8,
    atkPerLevel: 1.2,
    skillDmgPerLevel: 0.3,
    atkSpeedPerLevel: 0,
    critChancePerLevel: 0,
    cooldownPerLevel: 0,

    milestoneAtk: 5,
    milestoneHp: 20,
    milestoneSkillDmg: 2,
    milestoneCritDamage: 0,
    milestoneAtkSpeed: 0,
    milestoneCooldown: 0,
  },

  // 🏹 궁수: 공격 속도 & DPS 체감
  archer: {
    hpPerLevel: 4,
    atkPerLevel: 0.8,
    skillDmgPerLevel: 0.5,
    atkSpeedPerLevel: 2,        // 매 레벨 공격 간격 -2ms
    critChancePerLevel: 0.1,
    cooldownPerLevel: 0,

    milestoneAtk: 3,
    milestoneHp: 10,
    milestoneSkillDmg: 3,
    milestoneCritDamage: 5,     // +5% 치명타 데미지
    milestoneAtkSpeed: 10,      // +10ms 공격속도 감소
    milestoneCooldown: 0,
  },

  // 🔮 마법사: 스킬 데미지 폭발적 성장
  mage: {
    hpPerLevel: 3,
    atkPerLevel: 0.4,
    skillDmgPerLevel: 1.2,      // 매 레벨 스킬 데미지 +1.2% (최고)
    atkSpeedPerLevel: 0,
    critChancePerLevel: 0,
    cooldownPerLevel: 0.1,      // 매 레벨 쿨감 +0.1%

    milestoneAtk: 2,
    milestoneHp: 8,
    milestoneSkillDmg: 8,       // +8% 스킬 데미지
    milestoneCritDamage: 0,
    milestoneAtkSpeed: 0,
    milestoneCooldown: 1,       // +1% 쿨타임 감소
  },
};

/** 몬스터 타입별 EXP 보상 */
export const ENEMY_EXP_TABLE: Record<string, { base: number; perWave: number }> = {
  VOLATILITY: { base: 8, perWave: 2 },    // 변동성: 약하지만 다수
  BAD_NEWS: { base: 15, perWave: 3 },     // 악재: 단단함
  OPPORTUNITY: { base: 12, perWave: 2 },  // 기회비용: 빠름
  OVERHEAT: { base: 50, perWave: 10 },    // 과열: 보스급
};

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
  // 덫 전용 필드
  trapTriggered?: boolean; // 덫이 터졌는지 여부
  trapDuration?: number; // 덫 지속시간 (ms)
  // 관통 전용 필드
  direction?: number; // 관통화살 방향 (radians)
  hitEnemies?: string[]; // 이미 맞은 적 ID 목록
}
