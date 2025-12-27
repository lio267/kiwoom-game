/**
 * 치트 이스터 에그 훅
 *
 * Tab 누르면 3초간 armed → 7979 입력 시 패널 열림
 * - 버튼/아이콘 없음
 * - input/textarea 포커스 시 무시
 * - Tab 기본 동작 preventDefault (치트 활성화 시)
 */

"use client";

import { useEffect, useCallback } from "react";
import { useCheatStore } from "../stores/cheatStore";
import { CHEAT_CONFIG } from "../types";

export function useCheatEasterEgg() {
  const {
    armed,
    armEasterEgg,
    disarmEasterEgg,
    appendInput,
    checkCode,
    closePanel,
    isOpen,
  } = useCheatStore();

  // 키 입력 핸들러
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // 치트 비활성화 시 무시
      if (!CHEAT_CONFIG.enabled) return;

      // input/textarea 포커스 시 무시
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // ESC로 패널 닫기
      if (e.key === "Escape" && isOpen) {
        closePanel();
        return;
      }

      // Tab 키: armed 시작
      if (e.key === "Tab") {
        e.preventDefault();
        if (!armed) {
          armEasterEgg();
        }
        return;
      }

      // armed 상태에서 숫자 입력
      if (armed && e.key >= "0" && e.key <= "9") {
        appendInput(e.key);

        // 코드 체크
        // 약간의 지연 후 체크 (상태 업데이트 대기)
        setTimeout(() => {
          checkCode();
        }, 10);
        return;
      }

      // 다른 키 입력 시 armed 해제
      if (armed && e.key !== "Tab") {
        // 숫자가 아닌 키 입력 시 해제
        if (!(e.key >= "0" && e.key <= "9")) {
          disarmEasterEgg();
        }
      }
    },
    [armed, armEasterEgg, disarmEasterEgg, appendInput, checkCode, closePanel, isOpen]
  );

  // armed 타임아웃 처리
  useEffect(() => {
    if (!armed) return;

    const timer = setTimeout(() => {
      disarmEasterEgg();
    }, CHEAT_CONFIG.armDuration);

    return () => clearTimeout(timer);
  }, [armed, disarmEasterEgg]);

  // 이벤트 리스너 등록
  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
