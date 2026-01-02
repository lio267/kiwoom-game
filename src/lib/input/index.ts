/**
 * 입력 시스템 익스포트
 */

export {
  normalizeActionFromKeyboardEvent,
  actionToSkillKey,
  actionToDirection,
  isTextInputFocused,
  KEY_MAPPING_RULES,
} from "./keyboardUtils";

export type { KeyboardAction } from "./keyboardUtils";
