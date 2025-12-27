/**
 * 치트 시스템 타입 정의
 *
 * Tab + 7979 이스터 에그로 열리는 개발용 치트 패널
 */

// 모디파이어 오버라이드 타입
export interface CheatModifiers {
  towerDamagePct: number;      // 타워 데미지 배율 (1.0 = 100%)
  towerAttackSpeedPct: number; // 타워 공격속도 배율
  towerRangePct: number;       // 타워 사거리 배율
  enemySpeedPct: number;       // 적 이동속도 배율
  goldRewardPct: number;       // 골드 보상 배율
  maintenanceCostMultiplier: number; // 유지비 배율
  maintenanceCostFlatDelta: number;  // 유지비 고정 증감
  stickmanDamagePct: number;   // 스틱맨 데미지 배율
  stickmanHpPct: number;       // 스틱맨 HP 배율
  stickmanCooldownPct: number; // 스틱맨 쿨다운 배율
}

// 치트 스토어 상태
export interface CheatStoreState {
  // 패널 열림 상태
  isOpen: boolean;
  // 이스터 에그 상태
  armed: boolean;
  armedAt: number;
  inputBuffer: string;
  // 모디파이어 오버라이드
  modifiers: CheatModifiers;
  overrideActive: boolean;
  // 유지비 비활성화
  maintenanceDisabled: boolean;
}

// 기본 모디파이어 값
export const DEFAULT_MODIFIERS: CheatModifiers = {
  towerDamagePct: 1.0,
  towerAttackSpeedPct: 1.0,
  towerRangePct: 1.0,
  enemySpeedPct: 1.0,
  goldRewardPct: 1.0,
  maintenanceCostMultiplier: 1.0,
  maintenanceCostFlatDelta: 0,
  stickmanDamagePct: 1.0,
  stickmanHpPct: 1.0,
  stickmanCooldownPct: 1.0,
};

// 별칭 (호환성)
export const DEFAULT_CHEAT_MODIFIERS = DEFAULT_MODIFIERS;

// 치트 코드 설정
export const CHEAT_CONFIG = {
  code: process.env.NEXT_PUBLIC_CHEAT_CODE || "7979",
  enabled: process.env.NEXT_PUBLIC_CHEAT_ENABLED !== "false",
  armDuration: 3000, // 3초
};

// 치트 설정 가져오기 (클라이언트용)
export function getCheatConfig() {
  return CHEAT_CONFIG;
}
