/**
 * 간단한 인메모리 Rate Limiter
 * 프로덕션에서는 Redis 기반 (upstash/ratelimit 등) 사용 권장
 */

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

// 주기적으로 만료된 엔트리 정리 (메모리 누수 방지)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}, 60_000); // 1분마다

export type RateLimitConfig = {
  /** 허용 요청 수 */
  limit: number;
  /** 시간 윈도우 (밀리초) */
  windowMs: number;
};

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

/**
 * Rate Limit 체크
 * @param identifier - 고유 식별자 (IP, userId 등)
 * @param config - Rate limit 설정
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  // 새 윈도우 시작
  if (!entry || entry.resetAt < now) {
    const newEntry: RateLimitEntry = {
      count: 1,
      resetAt: now + config.windowMs,
    };
    rateLimitStore.set(identifier, newEntry);
    return {
      success: true,
      remaining: config.limit - 1,
      resetAt: newEntry.resetAt,
    };
  }

  // 기존 윈도우 내 요청
  if (entry.count >= config.limit) {
    return {
      success: false,
      remaining: 0,
      resetAt: entry.resetAt,
    };
  }

  entry.count += 1;
  return {
    success: true,
    remaining: config.limit - entry.count,
    resetAt: entry.resetAt,
  };
}

/**
 * 클라이언트 IP 추출
 */
export function getClientIp(request: Request): string {
  // Vercel, Cloudflare 등 프록시 환경 지원
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  // 로컬 개발환경 fallback
  return "127.0.0.1";
}

// 사전 정의된 Rate Limit 설정
export const RATE_LIMITS = {
  /** 일반 API: 분당 60회 */
  DEFAULT: { limit: 60, windowMs: 60_000 },
  /** 검색 API: 분당 120회 (타이핑 검색 고려) */
  SEARCH: { limit: 120, windowMs: 60_000 },
  /** AI API: 분당 10회 (비용 고려) */
  AI: { limit: 10, windowMs: 60_000 },
  /** 인증 API: 분당 5회 (브루트포스 방지) */
  AUTH: { limit: 5, windowMs: 60_000 },
} as const;
