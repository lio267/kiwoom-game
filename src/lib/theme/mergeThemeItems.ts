/**
 * 추천 종목과 커스텀 종목 병합 로직
 */

import type { ThemeItem, ThemeStockInfo } from "./types";
import type { SymbolMap } from "@/lib/symbol/types";

/** 스냅샷 fallback 적용된 종목 정보 */
type StockInfoWithStale = ThemeStockInfo & { isStale?: boolean };

type MergeInput = {
  /** 추천 종목 정보 (API에서 가져온 데이터) */
  recommended: StockInfoWithStale[];
  /** 추천 종목 코드 리스트 */
  recommendedCodes: string[];
  /** 커스텀 종목 정보 (API에서 가져온 데이터) */
  customInfo: StockInfoWithStale[];
  /** 커스텀 종목 코드 리스트 */
  customCodes: string[];
  /** 종목 마스터 맵 (종목명 보완용) */
  symbolMap?: SymbolMap;
};

/**
 * 종목명 보완 함수
 * 1. info.name이 유효하면 사용
 * 2. symbolMap에서 조회
 * 3. 최후 fallback으로 code 사용
 */
function resolveName(
  code: string,
  infoName: string | undefined,
  symbolMap?: SymbolMap
): string {
  // info.name이 있고 code와 다르면 (정상적인 이름) 사용
  if (infoName && infoName !== code) {
    return infoName;
  }

  // symbolMap에서 조회
  if (symbolMap) {
    const symbol = symbolMap.get(code);
    if (symbol?.name && symbol.name !== code) {
      return symbol.name;
    }
  }

  // 최후 fallback
  return code;
}

/**
 * 추천 종목과 커스텀 종목을 병합
 *
 * 규칙:
 * 1. 중복 종목은 1개의 행으로 표시
 * 2. 추천+커스텀 모두인 경우 isRecommended=true, isCustom=true
 * 3. 커스텀 종목이 먼저 표시되고, 그 다음 추천 종목
 * 4. 종목명은 API 응답 > symbolMap > code 순서로 fallback
 */
export function mergeThemeItems(input: MergeInput): ThemeItem[] {
  const { recommended, recommendedCodes, customInfo, customCodes, symbolMap } = input;

  // 코드 -> 정보 맵 생성 (isStale 포함)
  const infoMap = new Map<string, StockInfoWithStale>();

  // 추천 종목 정보 추가
  for (const item of recommended) {
    infoMap.set(item.code, item);
  }

  // 커스텀 종목 정보 추가 (추천과 중복되면 덮어씀)
  for (const item of customInfo) {
    infoMap.set(item.code, item);
  }

  const recommendedSet = new Set(recommendedCodes);
  const customSet = new Set(customCodes);

  const result: ThemeItem[] = [];

  // 1. 커스텀 전용 종목 먼저 (추천에 없는 것)
  for (const code of customCodes) {
    if (!recommendedSet.has(code)) {
      const info = infoMap.get(code);
      const name = resolveName(code, info?.name, symbolMap);

      if (info) {
        result.push({
          ...info,
          name,
          isRecommended: false,
          isCustom: true,
          isStale: info.isStale ?? false,
        });
      } else {
        // 정보가 없는 경우 placeholder (symbolMap에서 이름 조회)
        result.push(createPlaceholder(code, false, true, symbolMap));
      }
    }
  }

  // 2. 추천 종목 (커스텀 여부 표시)
  for (const code of recommendedCodes) {
    const info = infoMap.get(code);
    const isAlsoCustom = customSet.has(code);
    const name = resolveName(code, info?.name, symbolMap);

    if (info) {
      result.push({
        ...info,
        name,
        isRecommended: true,
        isCustom: isAlsoCustom,
        isStale: info.isStale ?? false,
      });
    } else {
      result.push(createPlaceholder(code, true, isAlsoCustom, symbolMap));
    }
  }

  return result;
}

/**
 * 정보가 없는 종목의 placeholder 생성
 */
function createPlaceholder(
  code: string,
  isRecommended: boolean,
  isCustom: boolean,
  symbolMap?: SymbolMap
): ThemeItem {
  // symbolMap에서 이름 조회 시도
  const name = resolveName(code, undefined, symbolMap);

  return {
    code,
    name,
    price: 0,
    change: 0,
    changeRate: 0,
    volume: 0,
    isRecommended,
    isCustom,
  };
}

/**
 * 특정 코드가 이미 추천 목록에 있는지 확인
 */
export function isAlreadyRecommended(
  code: string,
  recommendedCodes: string[]
): boolean {
  return recommendedCodes.includes(code);
}
