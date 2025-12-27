/**
 * 치트 시스템 모듈
 *
 * 개발/테스트용 치트 패널 및 관련 기능
 *
 * NOTE: 이 시스템은 개발 및 테스트 용도로만 사용됩니다.
 * 프론트엔드 코드이므로 완전한 보안이 될 수 없습니다.
 * Production 환경에서는 기본적으로 비활성화됩니다.
 */

// 타입
export * from "./types";

// 스토어
export { useCheatStore, getCheatModifiersState, isMaintenanceDisabled, isCheatEnabled } from "./stores/cheatStore";

// 훅
export { useCheatEasterEgg } from "./hooks/useCheatEasterEgg";

// 컴포넌트
export { CheatPanel } from "./components/CheatPanel";

// 어댑터
export * as cheatGameAdapter from "./adapters/gameAdapter";
export * as cheatCardAdapter from "./adapters/cardAdapter";
export * as cheatStickmanAdapter from "./adapters/stickmanAdapter";
