"use client";

import { useEffect, useMemo, useState } from "react";
import { SimpleSparkline, SparklineSkeleton, type SparklinePoint } from "./SimpleSparkline";
import { cn } from "@/lib/utils";

interface SimpleChartSectionProps {
  code: string;
  enabled?: boolean;
  className?: string;
}

type FetchStatus = "idle" | "loading" | "success" | "error";

interface CompareApiResponse {
  data: {
    code: string;
    name: string;
    history: SparklinePoint[];
    metrics: {
      price: number;
      changeRate: number;
    };
  } | null;
  error?: string;
}

const PERIOD = "1M"; // 1개월 기간 고정

export function SimpleChartSection({
  code,
  enabled = true,
  className,
}: SimpleChartSectionProps) {
  const [data, setData] = useState<SparklinePoint[]>([]);
  const [status, setStatus] = useState<FetchStatus>("idle");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // 데이터 fetch
  useEffect(() => {
    if (!enabled || !code) {
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      setStatus("loading");

      try {
        // /compare 페이지에서 사용하는 동일한 API 호출
        // 이 API는 getCachedCandles를 통해 올바른 /api/dostk/chart를 사용
        const response = await fetch(`/api/compare/${code}?period=${PERIOD}`, {
          signal: controller.signal,
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result: CompareApiResponse = await response.json();

        if (cancelled) return;

        if (result.data?.history?.length) {
          setData(result.data.history);
          setStatus("success");
          setLastUpdated(new Date());
        } else {
          setData([]);
          setStatus("success");
        }
      } catch (error) {
        if (cancelled) return;

        // AbortError는 무시
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        // 에러는 console에만 로깅 (사용자에게 노출 안 함)
        console.error("[SimpleChartSection] Failed to fetch chart data:", error);
        setStatus("error");
      }
    };

    fetchData();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [code, enabled]);

  // 변동률 계산
  const trendInfo = useMemo(() => {
    if (data.length < 2) {
      return null;
    }
    const first = data[0];
    const last = data[data.length - 1];
    const change = last.percent - first.percent;
    const isPositive = change >= 0;

    return {
      change: last.percent,
      isPositive,
      label: isPositive ? "▲" : "▼",
    };
  }, [data]);

  // 마지막 업데이트 시간 포맷
  const updateTimeLabel = useMemo(() => {
    if (!lastUpdated) return null;
    return lastUpdated.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [lastUpdated]);

  return (
    <section
      className={cn(
        "rounded-2xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80",
        className
      )}
    >
      {/* 헤더 */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            추세 차트
          </h2>
          {trendInfo && status === "success" && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium",
                trendInfo.isPositive
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400"
                  : "bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"
              )}
            >
              <span>{trendInfo.label}</span>
              <span className="tabular-nums">
                {trendInfo.isPositive ? "+" : ""}
                {trendInfo.change.toFixed(2)}%
              </span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            최근 1개월
          </span>
          {updateTimeLabel && (
            <span>업데이트: 오후 {updateTimeLabel}</span>
          )}
        </div>
      </div>

      {/* 차트 영역 */}
      <div className="relative">
        {status === "loading" && <SparklineSkeleton height={200} />}

        {status === "error" && (
          <div className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              차트를 불러올 수 없습니다
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              간략 보기만 제공됩니다
            </p>
          </div>
        )}

        {status === "success" && data.length === 0 && (
          <div className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              표시할 데이터가 없습니다
            </p>
          </div>
        )}

        {status === "success" && data.length > 0 && (
          <SimpleSparkline data={data} height={200} showTooltip />
        )}

        {status === "idle" && !enabled && (
          <div className="flex h-[200px] items-center justify-center">
            <p className="text-sm text-zinc-400">준비 중...</p>
          </div>
        )}
      </div>

      {/* 안내 문구 */}
      <p className="mt-3 text-center text-xs text-zinc-400 dark:text-zinc-500">
        간략 추세 차트입니다. 상세 분석은 AI 코멘터리를 참고하세요.
      </p>
    </section>
  );
}
