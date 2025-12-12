import type { Candle, ChartTimeframe, StockSnapshot } from "@/types";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/api/quote";

type CacheEntry<T> = {
  data: T | null;
  expiresAt: number;
  inflight?: Promise<T>;
};

const SNAPSHOT_TTL_MS = 15_000;
const CANDLE_TTL_MS = 2 * 60_000;
const RATE_LIMIT_TTL_MS = 10_000; // 10초로 줄여서 더 빠르게 재시도

const snapshotCache = new Map<string, CacheEntry<StockSnapshot>>();
const candleCache = new Map<string, CacheEntry<Candle[]>>();
const rateLimitUntilMap = new Map<string, number>();

/** 지연 함수 */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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
    // 429 에러 시 재시도 로직 (최대 3회)
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) {
          // 재시도 시 지수 백오프 대기
          await delay(1000 * Math.pow(2, attempt - 1));
        }
        const snapshot = await getStockSnapshot(code);
        snapshotCache.set(code, {
          data: snapshot,
          expiresAt: Date.now() + SNAPSHOT_TTL_MS,
        });
        rateLimitUntilMap.delete(code);
        return snapshot;
      } catch (error) {
        lastError = error;
        if (isRateLimitError(error)) {
          // 429 에러면 재시도
          console.warn(`[snapshot] 429 for ${code}, attempt ${attempt + 1}/3`);
          continue;
        }
        // 다른 에러는 즉시 throw
        throw error;
      }
    }

    // 3회 재시도 후에도 실패
    if (isRateLimitError(lastError)) {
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
        // 밸류에이션 지표는 포함하지 않음 (undefined → null로 처리됨)
      };
    }
    throw lastError;
  })().finally(() => {
    const current = snapshotCache.get(code);
    if (current) {
      snapshotCache.set(code, {
        data: current.data,
        expiresAt: current.expiresAt,
      });
    }
  });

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

  // 429 에러 시 재시도 로직이 포함된 factory
  const fetchWithRetry = async (): Promise<Candle[]> => {
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) {
          await delay(1000 * Math.pow(2, attempt - 1));
        }
        return await fetchCandleSeries(code, timeframe, limit);
      } catch (error) {
        lastError = error;
        if (isRateLimitError(error)) {
          console.warn(`[candles] 429 for ${code}, attempt ${attempt + 1}/3`);
          continue;
        }
        throw error;
      }
    }
    // 3회 재시도 후에도 실패 - 빈 배열 반환 (차트 없음으로 처리)
    if (isRateLimitError(lastError)) {
      console.warn(`[candles] 429 exhausted for ${code}, returning empty`);
      return [];
    }
    throw lastError;
  };

  return resolveWithCache(candleCache, key, CANDLE_TTL_MS, fetchWithRetry);
}
