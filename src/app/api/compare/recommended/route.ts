import { NextResponse } from "next/server";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { getCachedSnapshot } from "@/lib/cache/marketDataCache";
import type { RecommendedStock, StockInfoItem } from "@/types";
import { THEMES } from "@/data/themes";

const DEFAULT_LIMIT = 6;
const MAX_LIMIT = 12;
const MIN_CANDIDATE_COUNT = 15;
const MAX_CANDIDATE_COUNT = 40;
const CANDIDATE_MULTIPLIER = 3;
const SNAPSHOT_CHUNK_SIZE = 3; // 429 방지를 위해 청크 크기 축소
const CHUNK_DELAY_MS = 300; // 청크 간 딜레이
const RANKING_CACHE_TTL = 30_000;
const RANKING_POOL_SIZE = 24;

const themeCodeSet = new Set<string>(
  THEMES.flatMap((theme) => theme.stocks)
);

let cachedRanking:
  | {
      data: RecommendedStock[];
      expiresAt: number;
    }
  | null = null;

let rankingPromise: Promise<RecommendedStock[]> | null = null;

const parseLimit = (input: string | null): number => {
  const parsed = Number(input);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_LIMIT;
  }
  return Math.min(MAX_LIMIT, Math.max(1, Math.floor(parsed)));
};

const parseExcludeSet = (input: string | null): Set<string> => {
  if (!input) {
    return new Set();
  }
  const codes = input
    .split(",")
    .map((code) => code.trim())
    .filter(Boolean);
  return new Set(codes);
};

const buildCandidateList = (
  universe: StockInfoItem[],
  exclude: Set<string>,
  count: number
) => {
  const eligible = universe.filter(
    (item) =>
      Boolean(item.code && item.name) && !exclude.has(item.code ?? "") && item.code
  );

  const prioritized: StockInfoItem[] = [];
  const fallback: StockInfoItem[] = [];

  eligible.forEach((item) => {
    if (item.code && themeCodeSet.has(item.code)) {
      prioritized.push(item);
    } else {
      fallback.push(item);
    }
  });

  const ordered = [...prioritized, ...fallback];
  return ordered.slice(0, count);
};

const toRecommendedStock = async (
  stock: StockInfoItem
): Promise<RecommendedStock | null> => {
  if (!stock.code) {
    return null;
  }

  try {
    const snapshot = await getCachedSnapshot(stock.code);
    const price = Math.max(0, snapshot.currentPrice ?? 0);
    const volume = Math.max(0, snapshot.volume ?? 0);
    return {
      code: stock.code,
      name: snapshot.name || stock.name || stock.code,
      market: stock.marketName ?? stock.marketCode ?? "UNKNOWN",
      price,
      volume,
      tradingValue: price * volume,
    };
  } catch (error) {
    console.error(
      `[compare/recommended] snapshot failed for ${stock.code}`,
      error
    );
    return null;
  }
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseLimit(searchParams.get("limit"));
  const exclude = parseExcludeSet(searchParams.get("exclude"));

  const ranking = await getRecommendedRanking();
  const filtered = ranking.filter((item) => !exclude.has(item.code));
  const data = filtered.slice(0, limit);

  return NextResponse.json(
    { data },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

async function getRecommendedRanking(): Promise<RecommendedStock[]> {
  const now = Date.now();
  if (cachedRanking && cachedRanking.expiresAt > now) {
    return cachedRanking.data;
  }

  if (rankingPromise) {
    return rankingPromise;
  }

  rankingPromise = buildRecommendedRanking()
    .then((data) => {
      cachedRanking = {
        data,
        expiresAt: Date.now() + RANKING_CACHE_TTL,
      };
      return data;
    })
    .finally(() => {
      rankingPromise = null;
    });

  return rankingPromise;
}

async function buildRecommendedRanking(): Promise<RecommendedStock[]> {
  const universe = await ensureStockUniverse();
  const candidateTarget = Math.min(
    MAX_CANDIDATE_COUNT,
    Math.max(
      MIN_CANDIDATE_COUNT,
      RANKING_POOL_SIZE * CANDIDATE_MULTIPLIER
    )
  );
  const candidates = buildCandidateList(universe, new Set(), candidateTarget);

  const collected: RecommendedStock[] = [];
  for (let i = 0; i < candidates.length; i += SNAPSHOT_CHUNK_SIZE) {
    // 청크 간 딜레이로 429 방지
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, CHUNK_DELAY_MS));
    }
    const chunk = candidates.slice(i, i + SNAPSHOT_CHUNK_SIZE);
    const chunkResults = await Promise.all(
      chunk.map((item) => toRecommendedStock(item))
    );
    chunkResults.forEach((result) => {
      if (result) {
        collected.push(result);
      }
    });
  }

  collected.sort((a, b) => {
    const valueDiff = b.tradingValue - a.tradingValue;
    if (valueDiff !== 0) {
      return valueDiff;
    }
    if (b.volume !== a.volume) {
      return b.volume - a.volume;
    }
    return a.code.localeCompare(b.code);
  });

  return collected.slice(0, RANKING_POOL_SIZE);
}
