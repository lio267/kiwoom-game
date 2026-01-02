/**
 * 키보드 입력 유틸리티
 *
 * 한글/영문 키보드 모두 지원하는 입력 정규화
 * - e.code 기반 처리 (언어/IME 무관, 가장 안정적)
 * - e.key 기반 보조 매핑 (한글 자판 호환)
 */

// ============================================
// 액션 타입
// ============================================

export type KeyboardAction =
  | "SKILL_Q"
  | "SKILL_W"
  | "SKILL_E"
  | "TOGGLE_AUTO"
  | "PAUSE"
  | "MOVE_UP"
  | "MOVE_DOWN"
  | "MOVE_LEFT"
  | "MOVE_RIGHT"
  | "NONE";

// ============================================
// Code 기반 매핑 (최우선)
// ============================================

const CODE_TO_ACTION: Record<string, KeyboardAction> = {
  // 스킬 키
  KeyQ: "SKILL_Q",
  KeyW: "SKILL_W",
  KeyE: "SKILL_E",

  // 자동공격 토글
  KeyT: "TOGGLE_AUTO",

  // 일시정지 (P키만)
  KeyP: "PAUSE",
  // Space는 스탯 패널용으로 page.tsx에서 처리

  // 이동 (방향키만)
  ArrowUp: "MOVE_UP",
  ArrowDown: "MOVE_DOWN",
  ArrowLeft: "MOVE_LEFT",
  ArrowRight: "MOVE_RIGHT",
};

// ============================================
// Key 기반 보조 매핑 (한글 포함)
// ============================================

const KEY_TO_ACTION: Record<string, KeyboardAction> = {
  // 영문 스킬 키
  q: "SKILL_Q",
  w: "SKILL_W",
  e: "SKILL_E",
  t: "TOGGLE_AUTO",
  p: "PAUSE",

  // 한글 스킬 키 (두벌식)
  ㅂ: "SKILL_Q", // Q 위치
  ㅈ: "SKILL_W", // W 위치
  ㄷ: "SKILL_E", // E 위치
  ㅅ: "TOGGLE_AUTO", // T 위치
  ㅔ: "PAUSE", // P 위치

  // 방향키는 code로 처리되므로 여기선 불필요
};

// ============================================
// 입력 가드 체크
// ============================================

/**
 * 현재 포커스가 텍스트 입력 요소인지 확인
 */
export function isTextInputFocused(): boolean {
  const activeEl = document.activeElement;
  if (!activeEl) return false;

  const tagName = activeEl.tagName.toLowerCase();

  // input, textarea 체크
  if (tagName === "input" || tagName === "textarea") {
    return true;
  }

  // contenteditable 체크
  if ((activeEl as HTMLElement).isContentEditable) {
    return true;
  }

  return false;
}

// ============================================
// 메인 정규화 함수
// ============================================

/**
 * KeyboardEvent를 게임 액션으로 정규화
 *
 * 우선순위:
 * 1. e.code 기반 매핑 (가장 안정적, IME/언어 무관)
 * 2. e.key 기반 매핑 (한글 자판 호환용)
 *
 * @param e KeyboardEvent
 * @returns KeyboardAction
 */
export function normalizeActionFromKeyboardEvent(
  e: KeyboardEvent
): KeyboardAction {
  // 1. Code 기반 매핑 (최우선)
  const codeAction = CODE_TO_ACTION[e.code];
  if (codeAction) {
    return codeAction;
  }

  // 2. Key 기반 매핑 (한글 포함 보조)
  // e.key가 'Process'인 경우는 IME 처리 중이므로 스킵
  if (e.key && e.key !== "Process") {
    const keyLower = e.key.toLowerCase();
    const keyAction = KEY_TO_ACTION[keyLower];
    if (keyAction) {
      return keyAction;
    }
  }

  return "NONE";
}

/**
 * 스킬 액션을 스킬 키로 변환
 */
export function actionToSkillKey(
  action: KeyboardAction
): "Q" | "W" | "E" | null {
  switch (action) {
    case "SKILL_Q":
      return "Q";
    case "SKILL_W":
      return "W";
    case "SKILL_E":
      return "E";
    default:
      return null;
  }
}

/**
 * 이동 액션을 방향으로 변환
 */
export function actionToDirection(
  action: KeyboardAction
): "up" | "down" | "left" | "right" | null {
  switch (action) {
    case "MOVE_UP":
      return "up";
    case "MOVE_DOWN":
      return "down";
    case "MOVE_LEFT":
      return "left";
    case "MOVE_RIGHT":
      return "right";
    default:
      return null;
  }
}

// ============================================
// 키 매핑 규칙 (디버그/문서용)
// ============================================

export const KEY_MAPPING_RULES = {
  skills: {
    Q: { code: "KeyQ", keys: ["q", "ㅂ"] },
    W: { code: "KeyW", keys: ["w", "ㅈ"] },
    E: { code: "KeyE", keys: ["e", "ㄷ"] },
  },
  toggleAuto: {
    T: { code: "KeyT", keys: ["t", "ㅅ"] },
  },
  pause: {
    P: { code: "KeyP", keys: ["p", "ㅔ"] },
    // Space는 스탯 패널용으로 사용
  },
  movement: {
    up: { code: "ArrowUp" },
    down: { code: "ArrowDown" },
    left: { code: "ArrowLeft" },
    right: { code: "ArrowRight" },
  },
} as const;
