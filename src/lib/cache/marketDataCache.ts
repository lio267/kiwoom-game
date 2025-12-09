import type { Candle, ChartTimeframe, StockSnapshot } from "@/types";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/api/quote";

type CacheEntry<T> = {
  data: T | null;
  expiresAt: number;
  inflight?: Promise<T>;
};

const SNAPSHOT_TTL_MS = 15_000;
const CANDLE_TTL_MS = 2 * 60_000;
const RATE_LIMIT_TTL_MS = 30_000;

const snapshotCache = new Map<string, CacheEntry<StockSnapshot>>();
const candleCache = new Map<string, CacheEntry<Candle[]>>();
const rateLimitUntilMap = new Map<string, number>();

const buildCandleKey = (code: string, timeframe: ChartTimeframe, limit: number) =>
  `${code}:${timeframe}:${limit}`;

async function resolveWithCache<T>(
  map: Map<string, CacheEntry<T>>,
  key: string,
  ttl: number,
  factory: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const existing = map.get(key);

  if (existing?.data && existing.expiresAt > now) {
    return existing.data;
  }

  if (existing?.inflight) {
    return existing.inflight;
  }

  const inflight = factory().then((result) => {
    map.set(key, { data: result, expiresAt: Date.now() + ttl });
    return result;
  });

  map.set(key, {
    data: existing?.data ?? null,
    expiresAt: existing?.expiresAt ?? 0,
    inflight,
  });

  try {
    return await inflight;
  } finally {
    const current = map.get(key);
    if (current) {
      map.set(key, { data: current.data, expiresAt: current.expiresAt });
    }
  }
}

const isRateLimitError = (error: unknown) => {
  const status = (error as { response?: { status?: number } })?.response?.status;
  if (status === 429) {
    return true;
  }
  const code = (error as { code?: unknown })?.code;
  if (typeof code === "string" || typeof code === "number") {
    return Number(code) === 429;
  }
  return false;
};

export async function getCachedSnapshot(
  code: string
): Promise<StockSnapshot> {
  if (!code) {
    throw new Error("Stock code is required");
  }

  const now = Date.now();
  const cacheEntry = snapshotCache.get(code);
  const rateLimitedUntil = rateLimitUntilMap.get(code) ?? 0;

  const cachedData = cacheEntry?.data ?? null;
  if (cachedData && cacheEntry!.expiresAt > now) {
    if (rateLimitedUntil > now) {
      return { ...cachedData, rateLimited: true };
    }
    return cachedData;
  }

  if (rateLimitedUntil > now && cachedData) {
    return { ...cachedData, rateLimited: true };
  }

  if (cacheEntry?.inflight) {
    return cacheEntry.inflight;
  }

  const inflight = (async () => {
    try {
      const snapshot = await getStockSnapshot(code);
      snapshotCache.set(code, {
        data: snapshot,
        expiresAt: Date.now() + SNAPSHOT_TTL_MS,
      });
      rateLimitUntilMap.delete(code);
      return snapshot;
    } catch (error) {
      if (isRateLimitError(error)) {
        rateLimitUntilMap.set(code, Date.now() + RATE_LIMIT_TTL_MS);
        if (cachedData) {
          return { ...cachedData, rateLimited: true };
        }
        return {
          code,
          name: "",
          currentPrice: 0,
          previousClose: 0,
          change: 0,
          changeRate: 0,
          volume: 0,
          rateLimited: true,
        };
      }
      throw error;
    } finally {
      const current = snapshotCache.get(code);
      if (current) {
        snapshotCache.set(code, {
          data: current.data,
          expiresAt: current.expiresAt,
        });
      }
    }
  })();

  snapshotCache.set(code, {
    data: cachedData,
    expiresAt: cacheEntry?.expiresAt ?? 0,
    inflight,
  });

  return inflight;
}

export async function getCachedCandles(
  code: string,
  timeframe: ChartTimeframe,
  limit: number
): Promise<Candle[]> {
  if (!code) {
    throw new Error("Stock code is required");
  }

  const key = buildCandleKey(code, timeframe, limit);
  return resolveWithCache(candleCache, key, CANDLE_TTL_MS, () =>
    fetchCandleSeries(code, timeframe, limit)
  );
}
