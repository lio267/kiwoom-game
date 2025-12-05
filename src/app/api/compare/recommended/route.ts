import { NextResponse } from "next/server";
import {
  ensureStockUniverse,
  type StockInfoItem,
} from "@/lib/kiwoom/api/stock-info";
import { getStockSnapshot } from "@/lib/kiwoom-rest";
import type { RecommendedStock } from "@/types/compare";
import { THEMES } from "@/data/themes";

const DEFAULT_LIMIT = 6;
const MAX_LIMIT = 12;
const MIN_CANDIDATE_COUNT = 20;
const MAX_CANDIDATE_COUNT = 80;
const CANDIDATE_MULTIPLIER = 4;
const SNAPSHOT_CHUNK_SIZE = 8;

const themeCodeSet = new Set<string>(
  THEMES.flatMap((theme) => theme.stocks)
);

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
    const snapshot = await getStockSnapshot(stock.code);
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

  const universe = await ensureStockUniverse();
  const candidateTarget = Math.min(
    MAX_CANDIDATE_COUNT,
    Math.max(
      MIN_CANDIDATE_COUNT,
      limit * CANDIDATE_MULTIPLIER
    )
  );
  const candidates = buildCandidateList(universe, exclude, candidateTarget);

  const collected: RecommendedStock[] = [];
  for (let i = 0; i < candidates.length; i += SNAPSHOT_CHUNK_SIZE) {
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

  const data = collected.slice(0, limit);

  return NextResponse.json(
    { data },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
