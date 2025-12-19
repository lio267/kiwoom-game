/**
 * 글로벌 Rate Limiter
 *
 * 서버 프로세스 전역에서 키움 API 호출 속도를 제어
 *
 * 기능:
 * 1. 토큰 버킷 알고리즘으로 초당 요청 수 제한
 * 2. 요청 큐로 동시 요청 순차 처리
 * 3. 타임아웃/abort 정책
 * 4. 카테고리별 rate limit (chart, theme 등)
 */

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

export interface RateLimiterConfig {
  /** 초당 최대 요청 수 */
  requestsPerSecond: number;
  /** 버킷 최대 토큰 수 (버스트 허용량) */
  bucketSize: number;
  /** 큐 최대 대기 수 */
  maxQueueSize: number;
  /** 큐 대기 타임아웃 (ms) */
  queueTimeoutMs: number;
  /** 요청 간 최소 간격 (ms) */
  minIntervalMs: number;
}

const DEFAULT_CONFIG: RateLimiterConfig = {
  requestsPerSecond: 2,       // 초당 2개
  bucketSize: 3,              // 최대 3개 버스트
  maxQueueSize: 50,           // 최대 50개 대기
  queueTimeoutMs: 30_000,     // 30초 타임아웃
  minIntervalMs: 500,         // 500ms 최소 간격
};

// 카테고리별 설정
const CATEGORY_CONFIGS: Record<string, Partial<RateLimiterConfig>> = {
  chart: {
    requestsPerSecond: 2,
    minIntervalMs: 500,
  },
  theme: {
    requestsPerSecond: 1,
    minIntervalMs: 1000,
  },
  snapshot: {
    requestsPerSecond: 5,
    minIntervalMs: 200,
  },
};

// ─────────────────────────────────────────────────────────────
// 토큰 버킷
// ─────────────────────────────────────────────────────────────

interface TokenBucket {
  tokens: number;
  lastRefill: number;
  config: RateLimiterConfig;
}

const buckets = new Map<string, TokenBucket>();

function getBucket(category: string): TokenBucket {
  let bucket = buckets.get(category);
  if (!bucket) {
    const config = {
      ...DEFAULT_CONFIG,
      ...CATEGORY_CONFIGS[category],
    };
    bucket = {
      tokens: config.bucketSize,
      lastRefill: Date.now(),
      config,
    };
    buckets.set(category, bucket);
  }
  return bucket;
}

/**
 * 토큰 리필 (시간 경과에 따라)
 */
function refillTokens(bucket: TokenBucket): void {
  const now = Date.now();
  const elapsed = now - bucket.lastRefill;
  const tokensToAdd = (elapsed / 1000) * bucket.config.requestsPerSecond;

  bucket.tokens = Math.min(
    bucket.config.bucketSize,
    bucket.tokens + tokensToAdd
  );
  bucket.lastRefill = now;
}

/**
 * 토큰 소비 시도
 */
function tryConsumeToken(category: string): boolean {
  const bucket = getBucket(category);
  refillTokens(bucket);

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return true;
  }

  return false;
}

/**
 * 다음 토큰까지 대기 시간 계산
 */
function getWaitTime(category: string): number {
  const bucket = getBucket(category);
  refillTokens(bucket);

  if (bucket.tokens >= 1) {
    return 0;
  }

  const tokensNeeded = 1 - bucket.tokens;
  const msPerToken = 1000 / bucket.config.requestsPerSecond;
  return Math.ceil(tokensNeeded * msPerToken);
}

// ─────────────────────────────────────────────────────────────
// 요청 큐
// ─────────────────────────────────────────────────────────────

interface QueuedRequest<T> {
  id: string;
  category: string;
  execute: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
  enqueuedAt: number;
  timeoutMs: number;
  abortController?: AbortController;
}

const requestQueues = new Map<string, QueuedRequest<unknown>[]>();
const processingFlags = new Map<string, boolean>();
const lastRequestTime = new Map<string, number>();

function getQueue(category: string): QueuedRequest<unknown>[] {
  let queue = requestQueues.get(category);
  if (!queue) {
    queue = [];
    requestQueues.set(category, queue);
  }
  return queue;
}

/**
 * 큐 처리 루프
 */
async function processQueue(category: string): Promise<void> {
  if (processingFlags.get(category)) {
    return; // 이미 처리 중
  }

  processingFlags.set(category, true);
  const queue = getQueue(category);
  const config = { ...DEFAULT_CONFIG, ...CATEGORY_CONFIGS[category] };

  try {
    while (queue.length > 0) {
      const request = queue[0];
      const now = Date.now();

      // 타임아웃 체크
      if (now - request.enqueuedAt > request.timeoutMs) {
        queue.shift();
        request.reject(new QueueTimeoutError(
          `Request timed out after ${request.timeoutMs}ms in queue`
        ));
        continue;
      }

      // 최소 간격 대기
      const lastTime = lastRequestTime.get(category) ?? 0;
      const elapsed = now - lastTime;
      if (elapsed < config.minIntervalMs) {
        await sleep(config.minIntervalMs - elapsed);
      }

      // 토큰 대기
      while (!tryConsumeToken(category)) {
        const waitTime = getWaitTime(category);
        await sleep(waitTime);

        // 대기 중 타임아웃 체크
        if (Date.now() - request.enqueuedAt > request.timeoutMs) {
          queue.shift();
          request.reject(new QueueTimeoutError(
            `Request timed out while waiting for rate limit`
          ));
          break;
        }
      }

      // 이미 제거된 경우 스킵
      if (queue[0] !== request) {
        continue;
      }

      // 요청 실행
      queue.shift();
      lastRequestTime.set(category, Date.now());

      try {
        const result = await request.execute();
        request.resolve(result);
      } catch (error) {
        request.reject(error as Error);
      }
    }
  } finally {
    processingFlags.set(category, false);
  }
}

// ─────────────────────────────────────────────────────────────
// 공개 API
// ─────────────────────────────────────────────────────────────

export class QueueTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QueueTimeoutError";
  }
}

/**
 * Rate-limited 요청 실행
 *
 * @param category 요청 카테고리 (chart, theme, snapshot)
 * @param execute 실행할 함수
 * @param options 옵션
 * @returns 실행 결과
 *
 * @example
 * const data = await executeWithRateLimit("chart", () => fetchDailyCandles("005930"));
 */
export async function executeWithRateLimit<T>(
  category: string,
  execute: () => Promise<T>,
  options: {
    timeoutMs?: number;
    abortController?: AbortController;
  } = {}
): Promise<T> {
  const config = { ...DEFAULT_CONFIG, ...CATEGORY_CONFIGS[category] };
  const queue = getQueue(category);

  // 큐 크기 체크
  if (queue.length >= config.maxQueueSize) {
    throw new QueueTimeoutError(
      `Request queue full (${queue.length}/${config.maxQueueSize})`
    );
  }

  return new Promise<T>((resolve, reject) => {
    const request: QueuedRequest<T> = {
      id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      execute,
      resolve,
      reject,
      enqueuedAt: Date.now(),
      timeoutMs: options.timeoutMs ?? config.queueTimeoutMs,
      abortController: options.abortController,
    };

    queue.push(request as QueuedRequest<unknown>);

    // abort 처리
    if (options.abortController) {
      options.abortController.signal.addEventListener("abort", () => {
        const index = queue.indexOf(request as QueuedRequest<unknown>);
        if (index > -1) {
          queue.splice(index, 1);
          reject(new Error("Request aborted"));
        }
      });
    }

    // 큐 처리 시작
    processQueue(category);
  });
}

/**
 * 즉시 실행 가능 여부 확인
 */
export function canExecuteImmediately(category: string): boolean {
  const queue = getQueue(category);
  if (queue.length > 0) {
    return false;
  }

  const config = { ...DEFAULT_CONFIG, ...CATEGORY_CONFIGS[category] };
  const lastTime = lastRequestTime.get(category) ?? 0;
  const elapsed = Date.now() - lastTime;

  return elapsed >= config.minIntervalMs && tryConsumeToken(category);
}

/**
 * 큐 상태 조회
 */
export function getQueueStatus(category: string): {
  queueSize: number;
  maxQueueSize: number;
  tokensAvailable: number;
  nextAvailableMs: number;
  isProcessing: boolean;
} {
  const queue = getQueue(category);
  const bucket = getBucket(category);
  refillTokens(bucket);

  return {
    queueSize: queue.length,
    maxQueueSize: bucket.config.maxQueueSize,
    tokensAvailable: Math.floor(bucket.tokens),
    nextAvailableMs: getWaitTime(category),
    isProcessing: processingFlags.get(category) ?? false,
  };
}

/**
 * 전체 큐 상태 조회
 */
export function getAllQueueStats(): Record<string, ReturnType<typeof getQueueStatus>> {
  const stats: Record<string, ReturnType<typeof getQueueStatus>> = {};
  for (const category of requestQueues.keys()) {
    stats[category] = getQueueStatus(category);
  }
  return stats;
}

/**
 * 카테고리별 설정 변경 (런타임)
 */
export function configureRateLimit(
  category: string,
  config: Partial<RateLimiterConfig>
): void {
  const bucket = getBucket(category);
  bucket.config = { ...bucket.config, ...config };
}

/**
 * 큐 초기화 (테스트용)
 */
export function resetQueue(category: string): void {
  const queue = getQueue(category);
  for (const request of queue) {
    request.reject(new Error("Queue reset"));
  }
  queue.length = 0;
  lastRequestTime.delete(category);
  buckets.delete(category);
}

/**
 * 전체 리셋 (테스트용)
 */
export function resetAllQueues(): void {
  for (const category of requestQueues.keys()) {
    resetQueue(category);
  }
  requestQueues.clear();
  processingFlags.clear();
  buckets.clear();
}

// ─────────────────────────────────────────────────────────────
// 유틸리티
// ─────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────────────────────────
// 로깅 훅 (선택적)
// ─────────────────────────────────────────────────────────────

type QueueEventHandler = (event: {
  type: "enqueue" | "dequeue" | "execute" | "timeout" | "abort";
  category: string;
  requestId: string;
  queueSize: number;
  waitTimeMs?: number;
}) => void;

let queueEventHandler: QueueEventHandler | null = null;

export function setQueueEventHandler(handler: QueueEventHandler | null): void {
  queueEventHandler = handler;
}
