/**
 * searchStocksBySnapshot.ts
 *
 * Enter 시점의 검색어 "스냅샷"을 기준으로 즉시 검색 결과를 계산하는 순수 함수.
 * - 디바운스나 상태 의존 없이, 주어진 query와 universe로 항상 동일한 결과 반환
 * - Enter 오선택 문제를 방지하기 위해 state 대신 snapshot 값을 직접 전달
 */

import type { StockInfoItem } from "@/types";
import {
  expandKeywords,
  matchRank,
  isExtensionProduct,
  type MatchRank,
} from "./stock-search";

const normalizeText = (value?: string) => (value ?? "").toLowerCase();

const trimLeadingZeros = (value: string) => {
  const trimmed = value.replace(/^0+/, "");
  return trimmed.length > 0 ? trimmed : null;
};

const buildCodeCandidates = (value: string): Set<string> => {
  const candidates = new Set<string>();
  const lowered = value.toLowerCase();
  candidates.add(lowered);
  const withoutZeros = trimLeadingZeros(value);
  if (withoutZeros && withoutZeros !== value) {
    candidates.add(withoutZeros.toLowerCase());
  }
  return candidates;
};

type RankedStock = {
  item: StockInfoItem;
  combinedRank: number;
  nameRank: MatchRank;
  codeRank: MatchRank;
  isExtension: boolean;
  nameLength: number;
};

const getMatchRank = (value: string, keywords: string[]): MatchRank => {
  if (!value) {
    return matchRank.NONE;
  }

  let rank: MatchRank = matchRank.NONE;

  for (const keyword of keywords) {
    if (!keyword) {
      continue;
    }
    if (value === keyword) {
      return matchRank.EXACT;
    }
    if (value.startsWith(keyword)) {
      rank = Math.min(rank, matchRank.PREFIX) as MatchRank;
      continue;
    }
    if (value.includes(keyword)) {
      rank = Math.min(rank, matchRank.CONTAINS) as MatchRank;
    }
  }

  return rank;
};

const scoreStocks = (
  stocks: StockInfoItem[],
  keywords: string[]
): RankedStock[] =>
  stocks.map((item) => {
    const name = normalizeText(item.name);
    const code = normalizeText(item.code);
    const nameRank = getMatchRank(name, keywords);
    const codeRank = getMatchRank(code, keywords);
    const codeWeightedRank =
      codeRank === matchRank.NONE ? matchRank.NONE : codeRank + 0.5;
    return {
      item,
      combinedRank: Math.min(nameRank, codeWeightedRank),
      nameRank,
      codeRank,
      isExtension: isExtensionProduct(item),
      nameLength: item.name?.length ?? Number.MAX_SAFE_INTEGER,
    };
  });

const sortRankedStocks = (ranked: RankedStock[]): StockInfoItem[] =>
  ranked
    .sort((a, b) => {
      if (a.combinedRank !== b.combinedRank) {
        return a.combinedRank - b.combinedRank;
      }
      if (a.nameRank !== b.nameRank) {
        return a.nameRank - b.nameRank;
      }
      if (a.isExtension !== b.isExtension) {
        return Number(a.isExtension) - Number(b.isExtension);
      }
      if (a.codeRank !== b.codeRank) {
        return a.codeRank - b.codeRank;
      }
      if (a.nameLength !== b.nameLength) {
        return a.nameLength - b.nameLength;
      }
      return a.item.code.localeCompare(b.item.code, "ko");
    })
    .map((entry) => entry.item);

/**
 * 주어진 query와 universe로 검색 결과를 계산하는 순수 함수
 *
 * @param query - 검색어 (Enter 시점의 스냅샷 값)
 * @param universe - 전체 종목 리스트
 * @returns 정렬된 검색 결과 배열
 */
export function searchStocksBySnapshot(
  query: string,
  universe: StockInfoItem[]
): StockInfoItem[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const keywords = expandKeywords(trimmed);
  const codeCandidates = buildCodeCandidates(trimmed);

  const filtered = universe.filter((item) => {
    const code = normalizeText(item.code);
    const name = normalizeText(item.name);
    if (!code && !name) {
      return false;
    }

    if (codeCandidates.has(code) || keywords.includes(name)) {
      return true;
    }

    return keywords.some((kw) => code.includes(kw) || name.includes(kw));
  });

  return sortRankedStocks(scoreStocks(filtered, keywords));
}

/**
 * 스냅샷 기반으로 1순위 종목을 반환
 *
 * @param query - 검색어 (Enter 시점의 스냅샷 값)
 * @param universe - 전체 종목 리스트
 * @returns 1순위 종목 또는 null
 */
export function getTopResultBySnapshot(
  query: string,
  universe: StockInfoItem[]
): StockInfoItem | null {
  const results = searchStocksBySnapshot(query, universe);
  return results[0] ?? null;
}
