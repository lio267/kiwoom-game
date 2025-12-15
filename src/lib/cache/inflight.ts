/**
 * In-Flight Request Deduplication + TTL Cache
 * 운영 안정화 1차 완료 버전
 *
 * 흐름:
 * 1) TTL 캐시에 유효한 값이 있으면 → 즉시 반환 (키움 API 0회)
 * 2) 캐시 미스 → inflight 요청이 있는지 확인
 * 3) inflight 있으면 → 그 Promise를 공유 (키움 API 0회)
 * 4) inflight 없으면 → 실제 키움 API 1번만 호출
 * 5) 성공 시 → TTL 캐시에 저장, inflight 해제
 * 6) 실패 시 → 캐시 저장 안 함, inflight 해제 (finally)
 */

// ============================================
// Inflight Map (동시 요청 중복 제거)
// ============================================

const inflightMap = new Map<string, Promise<unknown>>();

/**
 * 동시 요청 중복 제거 (inflight만)
 * - 같은 키로 동시에 요청하면 첫 번째 Promise를 공유
 * - 에러가 발생해도 finally에서 반드시 해제
 */
export async function dedupeRequest<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const existing = inflightMap.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = fetcher().finally(() => {
    inflightMap.delete(key);
  });

  inflightMap.set(key, promise);
  return promise;
}

// ============================================
// TTL Cache (짧은 시간 내 재요청 방지)
// ============================================

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cacheMap = new Map<string, CacheEntry<unknown>>();

// 주기적 캐시 정리 (메모리 누수 방지)
let cleanupScheduled = false;

function scheduleCleanup(): void {
  if (cleanupScheduled) return;
  cleanupScheduled = true;

  setTimeout(() => {
    cleanupScheduled = false;
    const now = Date.now();

    for (const [key, entry] of cacheMap) {
      if (entry.expiresAt <= now) {
        cacheMap.delete(key);
      }
    }
  }, 60_000); // 1분마다 정리
}

/**
 * Inflight + TTL 캐시 통합 함수 (최종 권장)
 *
 * @param key - 요청 고유 키 (예: "quote:005930")
 * @param fetcher - 실제 API 호출 함수
 * @param ttlMs - 캐시 유효 시간 (기본 3초)
 *
 * @example
 * const data = await dedupeRequestWithCache(
 *   `snapshot:${code}`,
 *   () => kiwoomFetch(TR.STOCK_SNAPSHOT, { stk_cd: code }),
 *   3000
 * );
 */
export async function dedupeRequestWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = 3000
): Promise<T> {
  // 1) 캐시 확인
  const cached = cacheMap.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // 2) 캐시 미스 → inflight 확인 + API 호출
  const data = await dedupeRequest(key, fetcher);

  // 3) 성공한 경우에만 캐시 저장 (에러는 캐시 안 함)
  cacheMap.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });

  // 메모리 정리 예약
  scheduleCleanup();

  return data;
}

// ============================================
// 유틸리티 함수
// ============================================

/** 특정 키 캐시 무효화 */
export function invalidateCache(key: string): void {
  cacheMap.delete(key);
}

/** 패턴 매칭 캐시 무효화 (예: "quote:"로 시작하는 모든 키) */
export function invalidateCacheByPrefix(prefix: string): void {
  for (const key of cacheMap.keys()) {
    if (key.startsWith(prefix)) {
      cacheMap.delete(key);
    }
  }
}

/** 전체 캐시 초기화 */
export function clearAllCache(): void {
  cacheMap.clear();
}

/** 현재 inflight 요청 수 (디버깅용) */
export function getInflightCount(): number {
  return inflightMap.size;
}

/** 현재 캐시 엔트리 수 (디버깅용) */
export function getCacheCount(): number {
  return cacheMap.size;
}

/** 캐시 상태 조회 (디버깅용) */
export function getCacheStats(): {
  inflight: number;
  cached: number;
  keys: string[];
} {
  return {
    inflight: inflightMap.size,
    cached: cacheMap.size,
    keys: Array.from(cacheMap.keys()),
  };
}
