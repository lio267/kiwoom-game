"use client";

/**
 * 차트 폴백/에러 상태 UI 컴포넌트
 *
 * 상황별 표시:
 * 1. 로딩 중 - 스켈레톤
 * 2. stale 데이터 - 경고 배너 + 차트
 * 3. 에러 + stale - 에러 배너 + stale 차트
 * 4. 에러 + 데이터 없음 - 에러 메시지 + 재시도 버튼
 * 5. 분봉 실패 → 일봉 폴백 - 폴백 안내
 */

import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, Clock, RefreshCw, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChartError } from "@/lib/chart/chart-types";

// ─────────────────────────────────────────────────────────────
// 타입 정의
// ─────────────────────────────────────────────────────────────

interface ChartFallbackProps {
  /** 에러 정보 */
  error: ChartError | null;
  /** stale 데이터 여부 */
  isStale: boolean;
  /** 데이터 존재 여부 */
  hasData: boolean;
  /** 로딩 중 여부 */
  isLoading: boolean;
  /** 백그라운드 fetching 여부 */
  isFetching: boolean;
  /** 캐시된 시점 (ISO string) */
  cachedAt: string | null;
  /** 다음 재시도까지 남은 시간 (ms) */
  retryAfterMs: number | null;
  /** 쿨다운 종료 시점 (ISO string) */
  cooldownUntil: string | null;
  /** 수동 재시도 */
  onRetry: () => void;
  /** 분봉 → 일봉 폴백 여부 */
  isFallbackToDaily?: boolean;
  /** 폴백 비활성화 토글 */
  onDisableFallback?: () => void;
  /** 차트 컴포넌트 */
  children: ReactNode;
}

// ─────────────────────────────────────────────────────────────
// 쿨다운 카운트다운 훅
// ─────────────────────────────────────────────────────────────

function useCooldownCountdown(cooldownUntil: string | null): number | null {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!cooldownUntil) {
      setRemaining(null);
      return;
    }

    const targetTime = new Date(cooldownUntil).getTime();

    const updateRemaining = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.ceil((targetTime - now) / 1000));
      setRemaining(diff > 0 ? diff : null);
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);

    return () => clearInterval(interval);
  }, [cooldownUntil]);

  return remaining;
}

// ─────────────────────────────────────────────────────────────
// 시간 포맷팅
// ─────────────────────────────────────────────────────────────

function formatCacheAge(cachedAt: string | null): string {
  if (!cachedAt) return "";

  const cached = new Date(cachedAt).getTime();
  const now = Date.now();
  const diffSeconds = Math.floor((now - cached) / 1000);

  if (diffSeconds < 60) return `${diffSeconds}초 전`;
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}분 전`;
  return `${Math.floor(diffSeconds / 3600)}시간 전`;
}

// ─────────────────────────────────────────────────────────────
// 메인 컴포넌트
// ─────────────────────────────────────────────────────────────

export function ChartFallback({
  error,
  isStale,
  hasData,
  isLoading,
  isFetching,
  cachedAt,
  retryAfterMs,
  cooldownUntil,
  onRetry,
  isFallbackToDaily,
  onDisableFallback,
  children,
}: ChartFallbackProps) {
  const cooldownRemaining = useCooldownCountdown(cooldownUntil);

  // 1. 로딩 중 (데이터 없음)
  if (isLoading && !hasData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">
            차트 데이터를 불러오는 중...
          </span>
        </div>
      </div>
    );
  }

  // 2. 에러 + 데이터 없음
  if (error && !hasData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-4 px-4 text-center">
          <AlertCircle className="h-12 w-12 text-destructive/60" />
          <div className="space-y-1">
            <p className="font-medium text-destructive">
              차트 데이터를 불러올 수 없습니다
            </p>
            <p className="text-sm text-muted-foreground">{error.message}</p>
          </div>

          {cooldownRemaining ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{cooldownRemaining}초 후 자동 재시도</span>
            </div>
          ) : (
            <button
              onClick={onRetry}
              disabled={isFetching}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium",
                "bg-primary text-primary-foreground hover:bg-primary/90",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
              {isFetching ? "재시도 중..." : "다시 시도"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3+ 데이터가 있는 경우 (stale 포함)
  return (
    <div className="relative">
      {/* 상태 배너 */}
      {(isStale || error || isFallbackToDaily) && (
        <div className="absolute inset-x-0 top-0 z-10">
          {/* stale 데이터 경고 */}
          {isStale && (
            <div className="mx-4 mt-2 rounded-md bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>
                    이전 데이터 표시 중
                    {cachedAt && (
                      <span className="text-amber-600 dark:text-amber-500">
                        {" "}({formatCacheAge(cachedAt)})
                      </span>
                    )}
                  </span>
                </div>
                {!cooldownRemaining && (
                  <button
                    onClick={onRetry}
                    disabled={isFetching}
                    className="text-amber-700 dark:text-amber-400 hover:underline text-xs shrink-0"
                  >
                    {isFetching ? "갱신 중..." : "새로고침"}
                  </button>
                )}
                {cooldownRemaining && (
                  <span className="text-xs text-amber-600 dark:text-amber-500">
                    {cooldownRemaining}초 후 재시도
                  </span>
                )}
              </div>
              {error && (
                <p className="mt-1 text-xs text-amber-600 dark:text-amber-500">
                  {error.message}
                </p>
              )}
            </div>
          )}

          {/* 분봉 → 일봉 폴백 안내 */}
          {isFallbackToDaily && (
            <div className="mx-4 mt-2 rounded-md bg-blue-50 dark:bg-blue-950/30 px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <ArrowDown className="h-4 w-4 shrink-0" />
                  <span>분봉 데이터 로딩 실패 → 일봉으로 표시 중</span>
                </div>
                {onDisableFallback && (
                  <button
                    onClick={onDisableFallback}
                    className="text-blue-700 dark:text-blue-400 hover:underline text-xs shrink-0"
                  >
                    폴백 끄기
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 백그라운드 fetching 인디케이터 */}
      {isFetching && hasData && (
        <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-xs font-medium text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300">
          <div className="flex items-center gap-1.5">
            <RefreshCw className="h-3 w-3 animate-spin" />
            업데이트 중...
          </div>
        </div>
      )}

      {/* 차트 */}
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 심플 로딩 스켈레톤
// ─────────────────────────────────────────────────────────────

export function ChartSkeleton({ height = 384 }: { height?: number }) {
  return (
    <div
      className="animate-pulse rounded-lg bg-muted/30"
      style={{ height }}
    >
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 에러 바운더리용 폴백
// ─────────────────────────────────────────────────────────────

export function ChartErrorBoundaryFallback({
  error,
  resetError,
}: {
  error: Error;
  resetError: () => void;
}) {
  return (
    <div className="flex h-96 items-center justify-center">
      <div className="flex flex-col items-center gap-4 px-4 text-center">
        <AlertCircle className="h-12 w-12 text-destructive/60" />
        <div className="space-y-1">
          <p className="font-medium text-destructive">
            차트 렌더링 중 오류가 발생했습니다
          </p>
          <p className="text-sm text-muted-foreground">
            {error.message}
          </p>
        </div>
        <button
          onClick={resetError}
          className={cn(
            "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium",
            "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          <RefreshCw className="h-4 w-4" />
          다시 시도
        </button>
      </div>
    </div>
  );
}
