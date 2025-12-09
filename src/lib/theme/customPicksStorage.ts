/**
 * 테마별 커스텀 종목 localStorage 저장/로드
 * 향후 백엔드 연동 시 이 파일만 수정하면 됨
 */

import type { CustomPicksMap } from "./types";

const STORAGE_KEY = "nextinfo_theme_custom_v1";

/**
 * 모든 테마의 커스텀 종목 로드
 */
export function loadCustomPicks(): CustomPicksMap {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return {};
    }
    return parsed as CustomPicksMap;
  } catch {
    return {};
  }
}

/**
 * 특정 테마의 커스텀 종목 로드
 */
export function loadCustomPicksForTheme(themeId: string): string[] {
  const all = loadCustomPicks();
  return all[themeId] ?? [];
}

/**
 * 모든 테마의 커스텀 종목 저장
 */
export function saveCustomPicks(picks: CustomPicksMap): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(picks));
  } catch (error) {
    console.error("[customPicksStorage] 저장 실패:", error);
  }
}

/**
 * 특정 테마에 종목 추가
 */
export function addCustomPick(themeId: string, stockCode: string): CustomPicksMap {
  const current = loadCustomPicks();
  const themeList = current[themeId] ?? [];

  // 중복 체크
  if (themeList.includes(stockCode)) {
    return current;
  }

  const updated = {
    ...current,
    [themeId]: [...themeList, stockCode],
  };

  saveCustomPicks(updated);
  return updated;
}

/**
 * 특정 테마에서 종목 삭제
 */
export function removeCustomPick(themeId: string, stockCode: string): CustomPicksMap {
  const current = loadCustomPicks();
  const themeList = current[themeId] ?? [];

  const updated = {
    ...current,
    [themeId]: themeList.filter((code) => code !== stockCode),
  };

  saveCustomPicks(updated);
  return updated;
}

/**
 * 선택된 테마 ID 저장/로드
 */
const SELECTED_THEME_KEY = "nextinfo_selected_theme_v1";

export function loadSelectedTheme(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return localStorage.getItem(SELECTED_THEME_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedTheme(themeId: string): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(SELECTED_THEME_KEY, themeId);
  } catch (error) {
    console.error("[customPicksStorage] 테마 저장 실패:", error);
  }
}
