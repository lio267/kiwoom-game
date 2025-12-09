import type { StockInfoItem } from "@/types";

const ETF_MARKET_CODES = new Set(["8"]);
const EXTENSION_KEYWORDS = [
  "etf",
  "etn",
  "펀드",
  "focus",
  "포커스",
  "레버리지",
  "인버스",
  "선물",
  "theme",
  "thematic",
];

const BRAND_KEYWORD_MAP: Record<string, string[]> = {
  "네이버": ["NAVER", "035420"],
  "카카오": ["KAKAO", "035720"],
  "삼성전자": ["SAMSUNG", "005930"],
  "엘지": ["LG"],
  "현대": ["HYUNDAI"],
  "기아": ["KIA"],
  "포스코": ["POSCO"],
  "에스케이": ["SK"],
  "sk": ["에스케이"],
  "lg": ["엘지"],
};

export const matchRank = {
  EXACT: 0,
  PREFIX: 1,
  CONTAINS: 2,
  NONE: 3,
} as const;

export type MatchRank = (typeof matchRank)[keyof typeof matchRank];

const normalizeText = (value?: string) => (value ?? "").toLowerCase();

export const isSingleJamo = (value: string) => /^[\u3130-\u318F]$/.test(value);

export const expandKeywords = (keyword: string): string[] => {
  const lower = keyword.toLowerCase();
  const keywords = [lower];

  for (const [korean, variants] of Object.entries(BRAND_KEYWORD_MAP)) {
    if (korean.toLowerCase() === lower) {
      keywords.push(...variants.map((variant) => variant.toLowerCase()));
      continue;
    }
    if (variants.some((variant) => variant.toLowerCase() === lower)) {
      keywords.push(korean.toLowerCase());
    }
  }

  return [...new Set(keywords)];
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

export const isExtensionProduct = (item: StockInfoItem): boolean => {
  if (!item) {
    return false;
  }

  const marketCode = item.marketCode?.trim() ?? "";
  if (ETF_MARKET_CODES.has(marketCode)) {
    return true;
  }

  const name = normalizeText(item.name);
  const marketName = normalizeText(item.marketName);

  return EXTENSION_KEYWORDS.some(
    (token) => name.includes(token) || marketName.includes(token)
  );
};

export type RankedStock = {
  item: StockInfoItem;
  combinedRank: number;
  nameRank: MatchRank;
  codeRank: MatchRank;
  isExtension: boolean;
  nameLength: number;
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

export const searchStocks = (
  keyword: string,
  universe: StockInfoItem[]
): StockInfoItem[] => {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return universe;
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

    return keywords.some(
      (kw) => code.includes(kw) || name.includes(kw)
    );
  });

  return sortRankedStocks(scoreStocks(filtered, keywords));
};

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
