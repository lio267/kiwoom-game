/**
 * 전략 카드 시스템 - 타입 정의
 *
 * 기존 "영웅" 시스템을 대체하는 패시브 업그레이드 카드 시스템
 */

// ============================================
// 기본 타입
// ============================================

/** 카드 등급 */
export type CardRarity = "C" | "B" | "A" | "S" | "SS";

/** 카드 효과 대상 */
export type ModifierTarget =
  | "tower_damage" // 타워 공격력
  | "tower_attack_speed" // 타워 공격속도
  | "tower_range" // 타워 사거리
  | "gold_reward" // 골드 보상
  | "enemy_speed" // 적 이동속도 (낮을수록 유리)
  | "maintenance_cost" // 유지비 (낮을수록 유리)
  | "stickman_damage" // 스틱맨 공격력
  | "stickman_hp" // 스틱맨 체력
  | "stickman_cooldown" // 스틱맨 소환 쿨다운 (낮을수록 유리)
  | "core_max_hp" // 코어 최대 체력
  | "wave_gold_bonus"; // 웨이브 클리어 골드

/** 효과 연산 타입 */
export type ModifierOperation = "add" | "multiply";

// ============================================
// 카드 효과
// ============================================

/** 단일 효과 */
export interface CardEffect {
  target: ModifierTarget;
  operation: ModifierOperation;
  value: number;
  /** 레벨별 증가량 (기본값의 %) */
  levelScaling?: number;
}

/** 카드 정의 (불변 데이터) */
export interface StrategyCardDef {
  id: string;
  name: string;
  rarity: CardRarity;
  description: string;
  /** 카드 아이콘 (이모지) */
  icon: string;
  /** 기본 효과들 (레벨 1 기준) */
  effects: CardEffect[];
  /** 풍미 텍스트 */
  flavorText?: string;
}

// ============================================
// 소유 카드
// ============================================

/** 보유 카드 */
export interface OwnedCard {
  cardId: string;
  /** 카드 레벨 (1~5) */
  level: number;
  /** 조각 수 (다음 레벨업용) */
  shards: number;
}

/** 레벨업에 필요한 조각 수 */
export const LEVEL_UP_SHARDS: Record<number, number> = {
  1: 10, // 1→2
  2: 25, // 2→3
  3: 50, // 3→4
  4: 100, // 4→5
  5: 0, // 최대 레벨
};

/** 중복 획득 시 조각 변환량 */
export const DUPLICATE_SHARDS: Record<CardRarity, number> = {
  C: 5,
  B: 10,
  A: 20,
  S: 35,
  SS: 60,
};

// ============================================
// 장착 시스템
// ============================================

/** 장착 슬롯 수 */
export const MAX_EQUIP_SLOTS = 5;

/** 장착된 카드 ID 배열 */
export type EquippedCards = (string | null)[];

// ============================================
// 가챠 설정
// ============================================

/** 등급별 확률 */
export const RARITY_PROBABILITIES: Record<CardRarity, number> = {
  C: 0.5,
  B: 0.3,
  A: 0.15,
  S: 0.04,
  SS: 0.01,
};

/** 천장 설정 */
export const PITY_CONFIG = {
  /** 소프트 천장 시작 (SS 확률 증가) */
  softPityStart: 60,
  /** 소프트 천장 당 SS 확률 증가량 */
  softPityIncrement: 0.004,
  /** 하드 천장 (SS 확정) */
  hardPity: 80,
};

/** 뽑기 비용 */
export const PULL_COST = {
  single: 100,
  ten: 900, // 10% 할인
};

// ============================================
// 등급별 스타일
// ============================================

export const RARITY_CONFIG: Record<
  CardRarity,
  {
    name: string;
    color: string;
    bgColor: string;
    borderColor: string;
    glowColor: string;
  }
> = {
  C: {
    name: "Common",
    color: "text-gray-400",
    bgColor: "bg-gray-900/50",
    borderColor: "border-gray-600",
    glowColor: "shadow-gray-500/20",
  },
  B: {
    name: "Uncommon",
    color: "text-green-400",
    bgColor: "bg-green-900/30",
    borderColor: "border-green-600",
    glowColor: "shadow-green-500/30",
  },
  A: {
    name: "Rare",
    color: "text-blue-400",
    bgColor: "bg-blue-900/30",
    borderColor: "border-blue-500",
    glowColor: "shadow-blue-500/40",
  },
  S: {
    name: "Epic",
    color: "text-purple-400",
    bgColor: "bg-purple-900/30",
    borderColor: "border-purple-500",
    glowColor: "shadow-purple-500/50",
  },
  SS: {
    name: "Legendary",
    color: "text-amber-400",
    bgColor: "bg-amber-900/30",
    borderColor: "border-amber-500",
    glowColor: "shadow-amber-500/60",
  },
};

// ============================================
// 뽑기 결과
// ============================================

export interface PullResult {
  card: StrategyCardDef;
  isNew: boolean;
  shardsGained?: number;
}

// ============================================
// 스토어 상태
// ============================================

export interface CardStoreState {
  /** 보유 카드 목록 */
  ownedCards: OwnedCard[];
  /** 장착된 카드 ID (최대 5개) */
  equippedCards: EquippedCards;
  /** 가챠 상태 */
  gachaState: {
    totalPulls: number;
    pullsSinceLastSS: number;
  };
  /** 최근 뽑기 결과 (UI용) */
  lastPullResults: PullResult[];
}

// ============================================
// 계산된 모디파이어
// ============================================

export interface ComputedModifiers {
  towerDamagePct: number; // 기본 1.0 = 100%
  towerAttackSpeedPct: number;
  towerRangePct: number;
  goldRewardPct: number;
  enemySpeedPct: number;
  maintenanceCostPct: number;
  stickmanDamagePct: number;
  stickmanHpPct: number;
  stickmanCooldownPct: number;
  coreMaxHpFlat: number;
  waveGoldBonusFlat: number;
}

/** 기본 모디파이어 (효과 없음) */
export const DEFAULT_MODIFIERS: ComputedModifiers = {
  towerDamagePct: 1.0,
  towerAttackSpeedPct: 1.0,
  towerRangePct: 1.0,
  goldRewardPct: 1.0,
  enemySpeedPct: 1.0,
  maintenanceCostPct: 1.0,
  stickmanDamagePct: 1.0,
  stickmanHpPct: 1.0,
  stickmanCooldownPct: 1.0,
  coreMaxHpFlat: 0,
  waveGoldBonusFlat: 0,
};
