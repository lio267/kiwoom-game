/**
 * 공유 캐시 (Redis/Upstash 지원)
 *
 * 멀티 인스턴스 환경(서버리스, Vercel 등)에서도
 * 캐시와 서킷브레이커 상태를 공유하여 호출 폭주 방지
 *
 * 환경변수:
 * - REDIS_URL: Redis 연결 URL (없으면 in-memory fallback)
 * - CHART_CACHE_REDIS_ENABLED: "true"로 설정 시 Redis 사용 (기본: false)
 */

import type { Candle } from "@/types";
import type { ChartRequestParams, ChartCacheEntry, CircuitState } from "./chart-types";
import { buildChartCacheKey } from "./chart-types";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface SharedCacheConfig {
  /** Redis URL */
  redisUrl: string | null;
  /** Redis 활성화 여부 */
  enabled: boolean;
  /** 캐시 TTL (초) */
  cacheTtlSeconds: number;
  /** stale 캐시 TTL (초) */
  staleTtlSeconds: number;
  /** 서킷 상태 TTL (초) */
  circuitTtlSeconds: number;
  /** 키 프리픽스 */
  keyPrefix: string;
}

const config: SharedCacheConfig = {
  redisUrl: process.env.REDIS_URL ?? process.env.KV_URL ?? null,
  enabled: process.env.CHART_CACHE_REDIS_ENABLED === "true",
  cacheTtlSeconds: 60,       // 1분
  staleTtlSeconds: 1800,     // 30분
  circuitTtlSeconds: 120,    // 2분
  keyPrefix: "lioview:chart:",
};

// ─────────────────────────────────────────────────────────────
// Redis 클라이언트 (Lazy initialization)
// ─────────────────────────────────────────────────────────────

type RedisClient = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, options?: { ex?: number }) => Promise<void>;
  del: (key: string) => Promise<void>;
  incr: (key: string) => Promise<number>;
  expire: (key: string, seconds: number) => Promise<void>;
  ttl: (key: string) => Promise<number>;
};

let redisClient: RedisClient | null = null;
let redisInitialized = false;
let redisAvailable = false;

async function getRedisClient(): Promise<RedisClient | null> {
  if (redisInitialized) {
    return redisAvailable ? redisClient : null;
  }

  redisInitialized = true;

  if (!config.enabled || !config.redisUrl) {
    console.info("[SharedCache] Redis disabled or URL not configured, using in-memory fallback");
    return null;
  }

  try {
    // Upstash REST API 사용 (서버리스 친화적)
    if (config.redisUrl.startsWith("https://")) {
      const token = process.env.REDIS_TOKEN ?? process.env.KV_REST_API_TOKEN;
      if (!token) {
        console.warn("[SharedCache] Redis token not found, using in-memory fallback");
        return null;
      }

      redisClient = createUpstashClient(config.redisUrl, token);
      redisAvailable = true;
      console.info("[SharedCache] Upstash Redis client initialized");
      return redisClient;
    }

    // 일반 Redis (ioredis) - 동적 import
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Redis = (await import("ioredis" as string)).default as new (
      url: string,
      options: Record<string, unknown>
    ) => {
      ping: () => Promise<string>;
      get: (key: string) => Promise<string | null>;
      set: (key: string, value: string, ...args: (string | number)[]) => Promise<string>;
      del: (key: string) => Promise<number>;
      incr: (key: string) => Promise<number>;
      expire: (key: string, seconds: number) => Promise<number>;
      ttl: (key: string) => Promise<number>;
    };
    const client = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 1,
      retryStrategy: (times: number) => (times > 2 ? null : Math.min(times * 100, 1000)),
      connectTimeout: 5000,
      commandTimeout: 3000,
    });

    // 연결 테스트
    await client.ping();

    redisClient = {
      get: (key) => client.get(key),
      set: async (key, value, options) => {
        if (options?.ex) {
          await client.set(key, value, "EX", options.ex);
        } else {
          await client.set(key, value);
        }
      },
      del: async (key) => { await client.del(key); },
      incr: (key) => client.incr(key),
      expire: async (key, seconds) => { await client.expire(key, seconds); },
      ttl: (key) => client.ttl(key),
    };

    redisAvailable = true;
    console.info("[SharedCache] Redis client initialized");
    return redisClient;
  } catch (error) {
    console.warn("[SharedCache] Redis connection failed, using in-memory fallback:", error);
    redisAvailable = false;
    return null;
  }
}

/**
 * Upstash REST API 클라이언트 생성
 */
function createUpstashClient(baseUrl: string, token: string): RedisClient {
  const request = async (command: string[]): Promise<unknown> => {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
    });

    if (!response.ok) {
      throw new Error(`Upstash error: ${response.status}`);
    }

    const data = await response.json();
    return data.result;
  };

  return {
    get: async (key) => {
      const result = await request(["GET", key]);
      return result as string | null;
    },
    set: async (key, value, options) => {
      if (options?.ex) {
        await request(["SET", key, value, "EX", String(options.ex)]);
      } else {
        await request(["SET", key, value]);
      }
    },
    del: async (key) => {
      await request(["DEL", key]);
    },
    incr: async (key) => {
      const result = await request(["INCR", key]);
      return result as number;
    },
    expire: async (key, seconds) => {
      await request(["EXPIRE", key, String(seconds)]);
    },
    ttl: async (key) => {
      const result = await request(["TTL", key]);
      return result as number;
    },
  };
}

// ─────────────────────────────────────────────────────────────
// In-Memory Fallback (Redis 미사용 시)
// ─────────────────────────────────────────────────────────────

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();

function cleanupMemory() {
  const now = Date.now();
  for (const [key, entry] of memoryStore) {
    if (entry.expiresAt <= now) {
      memoryStore.delete(key);
    }
  }
}

// 1분마다 정리
if (typeof setInterval !== "undefined") {
  setInterval(cleanupMemory, 60_000);
}

const memoryClient: RedisClient = {
  get: async (key) => {
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value;
  },
  set: async (key, value, options) => {
    const expiresAt = options?.ex
      ? Date.now() + options.ex * 1000
      : Date.now() + 3600_000; // 기본 1시간
    memoryStore.set(key, { value, expiresAt });
  },
  del: async (key) => {
    memoryStore.delete(key);
  },
  incr: async (key) => {
    const entry = memoryStore.get(key);
    const current = entry ? parseInt(entry.value, 10) || 0 : 0;
    const next = current + 1;
    memoryStore.set(key, {
      value: String(next),
      expiresAt: entry?.expiresAt ?? Date.now() + 60_000,
    });
    return next;
  },
  expire: async (key, seconds) => {
    const entry = memoryStore.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + seconds * 1000;
    }
  },
  ttl: async (key) => {
    const entry = memoryStore.get(key);
    if (!entry) return -2;
    const remaining = Math.ceil((entry.expiresAt - Date.now()) / 1000);
    return remaining > 0 ? remaining : -2;
  },
};

// ─────────────────────────────────────────────────────────────
// 통합 클라이언트 (Redis 또는 In-Memory)
// ─────────────────────────────────────────────────────────────

async function getClient(): Promise<RedisClient> {
  const redis = await getRedisClient();
  return redis ?? memoryClient;
}

// ─────────────────────────────────────────────────────────────
// 공유 캐시 API
// ─────────────────────────────────────────────────────────────

/**
 * 캐시에서 차트 데이터 조회
 */
export async function getSharedCache(
  params: ChartRequestParams
): Promise<{ data: Candle[]; cachedAt: number; isStale: boolean } | null> {
  const client = await getClient();
  const key = config.keyPrefix + "data:" + buildChartCacheKey(params);

  try {
    const raw = await client.get(key);
    if (!raw) return null;

    const entry: ChartCacheEntry = JSON.parse(raw);
    const now = Date.now();

    return {
      data: entry.data,
      cachedAt: entry.cachedAt,
      isStale: now > entry.expiresAt,
    };
  } catch (error) {
    console.warn("[SharedCache] Get error:", error);
    return null;
  }
}

/**
 * 캐시에 차트 데이터 저장
 */
export async function setSharedCache(
  params: ChartRequestParams,
  data: Candle[],
  ttlMs: number = config.cacheTtlSeconds * 1000
): Promise<void> {
  const client = await getClient();
  const key = config.keyPrefix + "data:" + buildChartCacheKey(params);

  const entry: ChartCacheEntry = {
    data,
    cachedAt: Date.now(),
    expiresAt: Date.now() + ttlMs,
    isLastSuccess: true,
    params,
  };

  try {
    // stale TTL로 저장 (실제 만료는 entry.expiresAt로 판단)
    await client.set(key, JSON.stringify(entry), {
      ex: config.staleTtlSeconds,
    });
  } catch (error) {
    console.warn("[SharedCache] Set error:", error);
  }
}

/**
 * 마지막 성공 데이터 조회 (stale fallback)
 */
export async function getSharedLastSuccess(
  params: ChartRequestParams
): Promise<{ data: Candle[]; cachedAt: number; ageMs: number } | null> {
  const client = await getClient();
  const key = config.keyPrefix + "last:" + buildChartCacheKey(params);

  try {
    const raw = await client.get(key);
    if (!raw) return null;

    const entry: ChartCacheEntry = JSON.parse(raw);
    const ageMs = Date.now() - entry.cachedAt;

    return {
      data: entry.data,
      cachedAt: entry.cachedAt,
      ageMs,
    };
  } catch (error) {
    console.warn("[SharedCache] GetLastSuccess error:", error);
    return null;
  }
}

/**
 * 마지막 성공 데이터 저장
 */
export async function setSharedLastSuccess(
  params: ChartRequestParams,
  data: Candle[]
): Promise<void> {
  const client = await getClient();
  const key = config.keyPrefix + "last:" + buildChartCacheKey(params);

  const entry: ChartCacheEntry = {
    data,
    cachedAt: Date.now(),
    expiresAt: Date.now() + config.staleTtlSeconds * 1000,
    isLastSuccess: true,
    params,
  };

  try {
    await client.set(key, JSON.stringify(entry), {
      ex: config.staleTtlSeconds,
    });
  } catch (error) {
    console.warn("[SharedCache] SetLastSuccess error:", error);
  }
}

// ─────────────────────────────────────────────────────────────
// 공유 서킷브레이커
// ─────────────────────────────────────────────────────────────

const CIRCUIT_KEY = config.keyPrefix + "circuit:global";

interface SharedCircuitState {
  state: CircuitState;
  failureCount: number;
  openUntil: number | null;
  lastUpdated: number;
}

/**
 * 공유 서킷 상태 조회
 */
export async function getSharedCircuitState(): Promise<SharedCircuitState> {
  const client = await getClient();

  try {
    const raw = await client.get(CIRCUIT_KEY);
    if (!raw) {
      return {
        state: "closed",
        failureCount: 0,
        openUntil: null,
        lastUpdated: Date.now(),
      };
    }

    const state: SharedCircuitState = JSON.parse(raw);
    const now = Date.now();

    // open 상태인데 시간이 지났으면 half_open으로
    if (state.state === "open" && state.openUntil && now >= state.openUntil) {
      state.state = "half_open";
    }

    return state;
  } catch (error) {
    console.warn("[SharedCache] GetCircuitState error:", error);
    return {
      state: "closed",
      failureCount: 0,
      openUntil: null,
      lastUpdated: Date.now(),
    };
  }
}

/**
 * 공유 서킷 실패 기록
 */
export async function recordSharedFailure(
  threshold: number = 5,
  openDurationMs: number = 30_000
): Promise<{ circuitOpened: boolean; retryAfterMs?: number }> {
  const client = await getClient();
  const failureKey = config.keyPrefix + "circuit:failures";

  try {
    // 실패 횟수 증가
    const failureCount = await client.incr(failureKey);

    // 첫 실패면 윈도우 시작 (60초)
    if (failureCount === 1) {
      await client.expire(failureKey, 60);
    }

    // 임계치 도달
    if (failureCount >= threshold) {
      const now = Date.now();
      const state: SharedCircuitState = {
        state: "open",
        failureCount,
        openUntil: now + openDurationMs,
        lastUpdated: now,
      };

      await client.set(CIRCUIT_KEY, JSON.stringify(state), {
        ex: config.circuitTtlSeconds,
      });

      console.warn(`[SharedCircuit] Circuit opened (${failureCount} failures)`);
      return { circuitOpened: true, retryAfterMs: openDurationMs };
    }

    return { circuitOpened: false };
  } catch (error) {
    console.warn("[SharedCache] RecordFailure error:", error);
    return { circuitOpened: false };
  }
}

/**
 * 공유 서킷 성공 기록
 */
export async function recordSharedSuccess(): Promise<void> {
  const client = await getClient();
  const failureKey = config.keyPrefix + "circuit:failures";

  try {
    const state = await getSharedCircuitState();

    if (state.state === "half_open") {
      // half_open에서 성공 → closed
      const newState: SharedCircuitState = {
        state: "closed",
        failureCount: 0,
        openUntil: null,
        lastUpdated: Date.now(),
      };

      await client.set(CIRCUIT_KEY, JSON.stringify(newState), {
        ex: config.circuitTtlSeconds,
      });

      // 실패 카운터 리셋
      await client.del(failureKey);

      console.info("[SharedCircuit] Circuit closed (recovered)");
    }
  } catch (error) {
    console.warn("[SharedCache] RecordSuccess error:", error);
  }
}

/**
 * 요청 허용 여부 확인
 */
export async function canMakeSharedRequest(): Promise<{
  allowed: boolean;
  state: CircuitState;
  retryAfterMs?: number;
}> {
  const state = await getSharedCircuitState();

  switch (state.state) {
    case "closed":
      return { allowed: true, state: "closed" };

    case "open":
      if (state.openUntil) {
        const remaining = state.openUntil - Date.now();
        if (remaining <= 0) {
          return { allowed: true, state: "half_open" };
        }
        return { allowed: false, state: "open", retryAfterMs: remaining };
      }
      return { allowed: false, state: "open", retryAfterMs: 30_000 };

    case "half_open":
      // half_open에서는 제한적으로 허용
      return { allowed: true, state: "half_open" };

    default:
      return { allowed: true, state: "closed" };
  }
}

// ─────────────────────────────────────────────────────────────
// 유틸리티
// ─────────────────────────────────────────────────────────────

/**
 * Redis 연결 상태 확인
 */
export async function isRedisConnected(): Promise<boolean> {
  const redis = await getRedisClient();
  return redis !== null;
}

/**
 * 캐시 통계
 */
export async function getSharedCacheStats(): Promise<{
  backend: "redis" | "memory";
  circuitState: SharedCircuitState;
}> {
  return {
    backend: (await getRedisClient()) ? "redis" : "memory",
    circuitState: await getSharedCircuitState(),
  };
}

/**
 * 테스트용 리셋
 */
export async function resetSharedCache(): Promise<void> {
  if (await getRedisClient()) {
    // Redis는 키 패턴으로 삭제가 어려우므로 개별 삭제 필요
    // 프로덕션에서는 사용하지 않음
    console.warn("[SharedCache] Redis reset not implemented");
  } else {
    memoryStore.clear();
  }
}
