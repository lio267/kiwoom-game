"use client";

/**
 * 차트 폴백/에러 상태 UI 컴포넌트 (리스크 최소화 버전)
 *
 * 상황별 표시:
 * 1. 로딩 중 - 스켈레톤
 * 2. stale 데이터 - 경고 배너 + 차트
 * 3. 8050 쿨다운 - 8050 배너 + stale 차트 + 수동 재시도 버튼
 * 4. 에러 + 데이터 없음 - 에러 메시지 + 수동 재시도 버튼
 * 5. 분봉 실패 → 일봉 폴백 - 폴백 안내
 *
 * 변경사항 (리스크 최소화):
 * - "N초 후 자동 재시도" 제거 → 수동 재시도만
 * - 8050 쿨다운 상태 표시 (분 단위)
 * - stale 데이터 항상 표시 (빈 화면 금지)
 */

import { useEffect, useState, useRef, type ReactNode } from "react";
import { AlertCircle, Clock, RefreshCw, ArrowDown, AlertTriangle, ShieldAlert } from "lucide-react";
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
  /** 8050 쿨다운 활성 여부 */
  is8050Cooldown?: boolean;
  /** 8050 쿨다운 남은 시간 (ms) */
  cooldownRemainingMs?: number;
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

function formatCooldownRemaining(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}분 ${seconds}초`;
  }
  return `${seconds}초`;
}

// ─────────────────────────────────────────────────────────────
// 8050 에러 배너 (쿨다운 중)
// ─────────────────────────────────────────────────────────────

function Error8050Banner({
  cooldownRemainingMs,
  cachedAt,
  onRetry,
  isFetching,
}: {
  cooldownRemainingMs: number;
  cachedAt: string | null;
  onRetry: () => void;
  isFetching: boolean;
}) {
  return (
    <div className="mx-4 mt-2 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 px-3 py-2.5 text-sm">
      <div className="flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-red-700 dark:text-red-300">
              API 접근이 일시 제한되었습니다
            </span>
            <span className="text-xs text-red-600 dark:text-red-400 tabular-nums">
              {formatCooldownRemaining(cooldownRemainingMs)} 남음
            </span>
          </div>
          <p className="text-xs text-red-600 dark:text-red-500">
            요청량 보호를 위해 자동 갱신이 중단되었습니다.
            {cachedAt && (
              <span className="ml-1">
                (캐시: {formatCacheAge(cachedAt)})
              </span>
            )}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={onRetry}
              disabled={isFetching}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-medium",
                "text-red-700 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <RefreshCw className={cn("h-3 w-3", isFetching && "animate-spin")} />
              {isFetching ? "재시도 중..." : "수동 재시도"}
            </button>
            <span className="text-xs text-red-500 dark:text-red-600">
              (쿨다운 무시)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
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
  is8050Cooldown = false,
  cooldownRemainingMs = 0,
  cooldownUntil,
  onRetry,
  isFallbackToDaily,
  onDisableFallback,
  children,
}: ChartFallbackProps) {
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

  // 2. 에러 + 데이터 없음 (8050 쿨다운 포함)
  if (error && !hasData) {
    const is8050Error = error.code === "8050" || is8050Cooldown;

    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-4 px-4 text-center">
          {is8050Error ? (
            <ShieldAlert className="h-12 w-12 text-red-500/70" />
          ) : (
            <AlertCircle className="h-12 w-12 text-destructive/60" />
          )}
          <div className="space-y-1">
            <p className={cn(
              "font-medium",
              is8050Error ? "text-red-600 dark:text-red-400" : "text-destructive"
            )}>
              {is8050Error
                ? "API 접근이 일시 제한되었습니다"
                : "차트 데이터를 불러올 수 없습니다"}
            </p>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            {is8050Cooldown && cooldownRemainingMs > 0 && (
              <p className="text-xs text-red-500 dark:text-red-400 mt-2">
                쿨다운: {formatCooldownRemaining(cooldownRemainingMs)} 남음
              </p>
            )}
          </div>

          {/* 수동 재시도 버튼 (항상 표시) */}
          <button
            onClick={onRetry}
            disabled={isFetching}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium",
              is8050Error
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "transition-colors"
            )}
          >
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
            {isFetching ? "재시도 중..." : "수동 재시도"}
          </button>

          {is8050Cooldown && (
            <p className="text-xs text-muted-foreground">
              수동 재시도는 쿨다운과 관계없이 시도합니다
            </p>
          )}
        </div>
      </div>
    );
  }

  // 3+ 데이터가 있는 경우 (stale 포함)
  return (
    <div className="relative">
      {/* 상태 배너 */}
      {(isStale || error || isFallbackToDaily || is8050Cooldown) && (
        <div className="absolute inset-x-0 top-0 z-10 space-y-2">
          {/* 8050 쿨다운 배너 (최우선) */}
          {is8050Cooldown && cooldownRemainingMs > 0 && (
            <Error8050Banner
              cooldownRemainingMs={cooldownRemainingMs}
              cachedAt={cachedAt}
              onRetry={onRetry}
              isFetching={isFetching}
            />
          )}

          {/* stale 데이터 경고 (8050 쿨다운이 아닐 때만) */}
          {isStale && !is8050Cooldown && (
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
                <button
                  onClick={onRetry}
                  disabled={isFetching}
                  className="text-amber-700 dark:text-amber-400 hover:underline text-xs shrink-0"
                >
                  {isFetching ? "갱신 중..." : "새로고침"}
                </button>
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

// ─────────────────────────────────────────────────────────────
// 토스트 Throttle 훅 (10분에 1회)
// ─────────────────────────────────────────────────────────────

const TOAST_THROTTLE_MS = 10 * 60_000; // 10분

/**
 * 토스트 throttle 훅
 * 동일 키에 대해 10분에 1회만 토스트 허용
 */
export function useThrottledToast() {
  const lastToastTimeRef = useRef<Map<string, number>>(new Map());

  const canShowToast = (key: string): boolean => {
    const lastTime = lastToastTimeRef.current.get(key);
    const now = Date.now();

    if (!lastTime || now - lastTime >= TOAST_THROTTLE_MS) {
      lastToastTimeRef.current.set(key, now);
      return true;
    }

    return false;
  };

  const getNextToastAvailableMs = (key: string): number | null => {
    const lastTime = lastToastTimeRef.current.get(key);
    if (!lastTime) return null;

    const elapsed = Date.now() - lastTime;
    const remaining = TOAST_THROTTLE_MS - elapsed;
    return remaining > 0 ? remaining : null;
  };

  return { canShowToast, getNextToastAvailableMs };
}
