/**
 * 차트 데이터 캐시 (통합)
 *
 * 1. 로컬 캐시 (in-memory) - 단일 인스턴스용
 * 2. 공유 캐시 (Redis) - 멀티 인스턴스용 (선택적)
 * 3. TTL 기반 캐시 (장중 10초, 장외 60초)
 * 4. 마지막 성공 데이터 저장 (stale fallback)
 * 5. Request coalescing (동시 요청 병합)
 */

import type { Candle, ChartTimeframe, MinuteScope } from "@/types";
import type { ChartCacheEntry, ChartRequestParams } from "./chart-types";
import { buildChartCacheKey } from "./chart-types";
import {
  getSharedCache,
  setSharedCache,
  getSharedLastSuccess,
  setSharedLastSuccess,
  isRedisConnected,
} from "./shared-cache";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface CacheConfig {
  /** 장중 TTL (ms) */
  marketOpenTtlMs: number;
  /** 장외 TTL (ms) */
  marketCloseTtlMs: number;
  /** stale 데이터 최대 보존 시간 (ms) */
  staleMaxAgeMs: number;
  /** 최대 캐시 엔트리 수 */
  maxEntries: number;
  /** 공유 캐시 우선 사용 */
  preferSharedCache: boolean;
}

const DEFAULT_CONFIG: CacheConfig = {
  marketOpenTtlMs: 10_000,      // 장중: 10초
  marketCloseTtlMs: 60_000,     // 장외: 60초
  staleMaxAgeMs: 30 * 60_000,   // 30분간 stale 데이터 보존
  maxEntries: 500,              // 최대 500개 엔트리
  preferSharedCache: true,      // Redis 있으면 우선 사용
};

// ─────────────────────────────────────────────────────────────
// 로컬 캐시 저장소
// ─────────────────────────────────────────────────────────────

interface CacheData extends ChartCacheEntry {
  accessedAt: number; // LRU용
}

const localCacheMap = new Map<string, CacheData>();
const localLastSuccessMap = new Map<string, CacheData>();
const inflightMap = new Map<string, Promise<Candle[]>>();

// ─────────────────────────────────────────────────────────────
// 장중/장외 판단
// ─────────────────────────────────────────────────────────────

/**
 * 한국 주식 시장 운영 시간 확인 (KST 기준)
 * 평일 09:00 ~ 15:30
 */
export function isMarketOpen(): boolean {
  const now = new Date();
  // KST = UTC + 9
  const kstHour = (now.getUTCHours() + 9) % 24;
  const kstMinutes = now.getUTCMinutes();

  // KST로 변환
  const kstDate = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const kstDay = kstDate.getUTCDay();

  // 토요일(6) 또는 일요일(0)
  if (kstDay === 0 || kstDay === 6) {
    return false;
  }

  const timeInMinutes = kstHour * 60 + kstMinutes;
  const marketOpen = 9 * 60;        // 09:00
  const marketClose = 15 * 60 + 30; // 15:30

  return timeInMinutes >= marketOpen && timeInMinutes <= marketClose;
}

/**
 * TTL 계산 (장중/장외에 따라 다름)
 */
export function getTtl(config: Partial<CacheConfig> = {}): number {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  return isMarketOpen() ? cfg.marketOpenTtlMs : cfg.marketCloseTtlMs;
}

// ─────────────────────────────────────────────────────────────
// 통합 캐시 조회
// ─────────────────────────────────────────────────────────────

/**
 * 캐시에서 데이터 조회 (공유 캐시 우선)
 */
export async function getFromCache(
  params: ChartRequestParams,
  config: Partial<CacheConfig> = {}
): Promise<{ data: Candle[]; isStale: boolean; cachedAt: number } | null> {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const key = buildChartCacheKey(params);
  const now = Date.now();

  // 1. 공유 캐시 확인 (Redis)
  if (cfg.preferSharedCache && await isRedisConnected()) {
    try {
      const shared = await getSharedCache(params);
      if (shared) {
        // 로컬 캐시에도 저장 (다음 요청 가속화)
        setLocalCache(key, shared.data, shared.cachedAt, cfg);
        return shared;
      }
    } catch (error) {
      console.warn("[ChartCache] Shared cache error, falling back to local:", error);
    }
  }

  // 2. 로컬 캐시 확인
  const entry = localCacheMap.get(key);
  if (entry) {
    // 유효한 캐시
    if (entry.expiresAt > now) {
      entry.accessedAt = now;
      return {
        data: entry.data,
        isStale: false,
        cachedAt: entry.cachedAt,
      };
    }
    // 만료됐지만 stale로 사용 가능
    if (now - entry.cachedAt < cfg.staleMaxAgeMs) {
      entry.accessedAt = now;
      return {
        data: entry.data,
        isStale: true,
        cachedAt: entry.cachedAt,
      };
    }
    // 너무 오래됨 - 삭제
    localCacheMap.delete(key);
  }

  return null;
}

/**
 * 캐시에 데이터 저장 (공유 + 로컬)
 */
export async function setToCache(
  params: ChartRequestParams,
  data: Candle[],
  config: Partial<CacheConfig> = {}
): Promise<void> {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const key = buildChartCacheKey(params);
  const now = Date.now();
  const ttl = getTtl(config);

  // 1. 로컬 캐시 저장
  setLocalCache(key, data, now, cfg);

  // 2. 공유 캐시 저장 (비동기, 실패 무시)
  if (cfg.preferSharedCache) {
    setSharedCache(params, data, ttl).catch((error) => {
      console.warn("[ChartCache] Shared cache set error:", error);
    });
    setSharedLastSuccess(params, data).catch((error) => {
      console.warn("[ChartCache] Shared lastSuccess set error:", error);
    });
  }
}

/**
 * 로컬 캐시에 저장
 */
function setLocalCache(
  key: string,
  data: Candle[],
  cachedAt: number,
  config: Partial<CacheConfig>
): void {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const ttl = getTtl(config);

  const entry: CacheData = {
    data,
    cachedAt,
    expiresAt: cachedAt + ttl,
    isLastSuccess: true,
    accessedAt: Date.now(),
  };

  localCacheMap.set(key, entry);

  // 마지막 성공 데이터도 저장
  localLastSuccessMap.set(key, { ...entry });

  // LRU 정리
  cleanupLocalCache(cfg);
}

/**
 * 마지막 성공 데이터 조회 (stale fallback)
 */
export async function getLastSuccess(
  params: ChartRequestParams,
  config: Partial<CacheConfig> = {}
): Promise<{ data: Candle[]; cachedAt: number; ageMs: number } | null> {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const key = buildChartCacheKey(params);

  // 1. 공유 캐시 확인
  if (cfg.preferSharedCache && await isRedisConnected()) {
    try {
      const shared = await getSharedLastSuccess(params);
      if (shared) {
        return shared;
      }
    } catch (error) {
      console.warn("[ChartCache] Shared lastSuccess error:", error);
    }
  }

  // 2. 로컬 캐시 확인
  const entry = localLastSuccessMap.get(key);
  if (!entry) {
    return null;
  }

  const now = Date.now();
  const ageMs = now - entry.cachedAt;

  // stale 최대 보존 시간 초과
  if (ageMs > cfg.staleMaxAgeMs) {
    localLastSuccessMap.delete(key);
    return null;
  }

  return {
    data: entry.data,
    cachedAt: entry.cachedAt,
    ageMs,
  };
}

// ─────────────────────────────────────────────────────────────
// Request Coalescing (동시 요청 병합)
// ─────────────────────────────────────────────────────────────

/**
 * 동시 요청 병합 + 캐시
 *
 * 같은 키로 동시에 요청이 들어오면:
 * 1. 캐시 확인 → 있으면 즉시 반환
 * 2. inflight 확인 → 있으면 Promise 공유
 * 3. 없으면 실제 API 호출
 */
export async function dedupeChartRequest(
  params: ChartRequestParams,
  fetcher: () => Promise<Candle[]>,
  config: Partial<CacheConfig> = {}
): Promise<{ data: Candle[]; source: "fresh" | "cache" | "stale_fallback"; cachedAt: number | null }> {
  const key = buildChartCacheKey(params);

  // 1. 캐시 확인
  const cached = await getFromCache(params, config);
  if (cached && !cached.isStale) {
    return {
      data: cached.data,
      source: "cache",
      cachedAt: cached.cachedAt,
    };
  }

  // 2. inflight 확인 (동시 요청 병합)
  const existing = inflightMap.get(key);
  if (existing) {
    const data = await existing;
    return {
      data,
      source: "fresh",
      cachedAt: Date.now(),
    };
  }

  // 3. 실제 API 호출
  const promise = fetcher()
    .then(async (data) => {
      await setToCache(params, data, config);
      return data;
    })
    .finally(() => {
      inflightMap.delete(key);
    });

  inflightMap.set(key, promise);

  const data = await promise;
  return {
    data,
    source: "fresh",
    cachedAt: Date.now(),
  };
}

// ─────────────────────────────────────────────────────────────
// 캐시 관리
// ─────────────────────────────────────────────────────────────

/**
 * LRU 기반 로컬 캐시 정리
 */
function cleanupLocalCache(config: Partial<CacheConfig> = {}): void {
  const cfg = { ...DEFAULT_CONFIG, ...config };

  if (localCacheMap.size <= cfg.maxEntries) {
    return;
  }

  // LRU: 가장 오래된 접근 순으로 정렬 후 삭제
  const entries = Array.from(localCacheMap.entries())
    .sort((a, b) => a[1].accessedAt - b[1].accessedAt);

  const toDelete = entries.slice(0, entries.length - cfg.maxEntries);
  for (const [key] of toDelete) {
    localCacheMap.delete(key);
  }
}

/**
 * 특정 키 캐시 무효화
 */
export function invalidateChartCache(params: ChartRequestParams): void {
  const key = buildChartCacheKey(params);
  localCacheMap.delete(key);
  // lastSuccessMap은 유지 (fallback용)
}

/**
 * 종목별 전체 캐시 무효화
 */
export function invalidateSymbolCache(symbol: string): void {
  for (const key of localCacheMap.keys()) {
    if (key.includes(`s:${symbol}`)) {
      localCacheMap.delete(key);
    }
  }
}

/**
 * 전체 캐시 초기화
 */
export function clearChartCache(): void {
  localCacheMap.clear();
  inflightMap.clear();
  // lastSuccessMap은 유지 (fallback용)
}

/**
 * 전체 캐시 + lastSuccess 초기화 (테스트용)
 */
export function clearAllChartData(): void {
  localCacheMap.clear();
  inflightMap.clear();
  localLastSuccessMap.clear();
}

/**
 * 캐시 통계 (디버깅용)
 */
export async function getChartCacheStats(): Promise<{
  localCacheSize: number;
  localLastSuccessSize: number;
  inflightSize: number;
  cacheKeys: string[];
  isRedisConnected: boolean;
}> {
  return {
    localCacheSize: localCacheMap.size,
    localLastSuccessSize: localLastSuccessMap.size,
    inflightSize: inflightMap.size,
    cacheKeys: Array.from(localCacheMap.keys()),
    isRedisConnected: await isRedisConnected(),
  };
}
