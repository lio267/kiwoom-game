/**
 * 치트 스토어
 *
 * 치트 패널 상태 및 모디파이어 관리
 */

import { create } from "zustand";
import type { CheatStoreState, CheatModifiers } from "../types";
import { DEFAULT_MODIFIERS, CHEAT_CONFIG } from "../types";

interface CheatStoreActions {
  // 패널 제어
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  // 이스터 에그
  armEasterEgg: () => void;
  disarmEasterEgg: () => void;
  appendInput: (char: string) => void;
  clearInput: () => void;
  checkCode: () => boolean;
  // 모디파이어
  setModifier: <K extends keyof CheatModifiers>(key: K, value: number) => void;
  resetModifiers: () => void;
  toggleOverride: () => void;
  // 유지비
  setMaintenanceDisabled: (disabled: boolean) => void;
}

const initialState: CheatStoreState = {
  isOpen: false,
  armed: false,
  armedAt: 0,
  inputBuffer: "",
  modifiers: { ...DEFAULT_MODIFIERS },
  overrideActive: false,
  maintenanceDisabled: false,
};

export const useCheatStore = create<CheatStoreState & CheatStoreActions>()(
  (set, get) => ({
    ...initialState,

    // 패널 제어
    openPanel: () => set({ isOpen: true }),
    closePanel: () => set({ isOpen: false }),
    togglePanel: () => set((s) => ({ isOpen: !s.isOpen })),

    // 이스터 에그
    armEasterEgg: () => set({
      armed: true,
      armedAt: Date.now(),
      inputBuffer: "",
    }),

    disarmEasterEgg: () => set({
      armed: false,
      armedAt: 0,
      inputBuffer: "",
    }),

    appendInput: (char) => {
      const { armed, armedAt, inputBuffer } = get();

      // armed 상태가 아니거나 3초 지났으면 무시
      if (!armed || Date.now() - armedAt > CHEAT_CONFIG.armDuration) {
        set({ armed: false, inputBuffer: "" });
        return;
      }

      const newBuffer = inputBuffer + char;
      set({ inputBuffer: newBuffer });
    },

    clearInput: () => set({ inputBuffer: "" }),

    checkCode: () => {
      const { inputBuffer, armed, armedAt } = get();

      // armed 상태가 아니거나 3초 지났으면 실패
      if (!armed || Date.now() - armedAt > CHEAT_CONFIG.armDuration) {
        return false;
      }

      // 코드 체크
      if (inputBuffer === CHEAT_CONFIG.code) {
        set({
          isOpen: true,
          armed: false,
          inputBuffer: "",
        });
        return true;
      }

      // 코드 길이 초과 시 실패
      if (inputBuffer.length >= CHEAT_CONFIG.code.length) {
        set({ armed: false, inputBuffer: "" });
        return false;
      }

      return false;
    },

    // 모디파이어
    setModifier: (key, value) => {
      set((s) => ({
        modifiers: {
          ...s.modifiers,
          [key]: value,
        },
      }));
    },

    resetModifiers: () => set({ modifiers: { ...DEFAULT_MODIFIERS } }),

    toggleOverride: () => set((s) => ({ overrideActive: !s.overrideActive })),

    setMaintenanceDisabled: (disabled) => set({ maintenanceDisabled: disabled }),
  })
);

// 헬퍼 함수들
export function getCheatModifiersState() {
  return useCheatStore.getState().modifiers;
}

export function isMaintenanceDisabled() {
  return useCheatStore.getState().maintenanceDisabled;
}

export function isCheatEnabled() {
  return CHEAT_CONFIG.enabled;
}
