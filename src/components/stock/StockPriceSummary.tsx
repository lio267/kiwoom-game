import { cn, formatNumber } from "@/lib/utils";
import type { UseStockSnapshotResult } from "@/hooks/useStockSnapshot";
import { Skeleton } from "@/components/ui/skeleton";

const priceClass = (change?: number | null) => {
  if (!change) {
    return "text-zinc-900 dark:text-zinc-50";
  }
  if (change > 0) {
    return "text-red-500";
  }
  if (change < 0) {
    return "text-sky-500";
  }
  return "text-zinc-900 dark:text-zinc-50";
};

const formatPriceValue = (value?: number | null) => {
  if (value === null || value === undefined) {
    return "-";
  }
  return formatNumber(Math.abs(value));
};

const statusClassMap = {
  muted: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200",
  danger: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200",
};

type StockPriceSummaryProps = {
  snapshotQuery: UseStockSnapshotResult;
  className?: string;
};

export function StockPriceSummary({ snapshotQuery, className }: StockPriceSummaryProps) {
  const snapshot = snapshotQuery.data;
  const delayStatus = snapshotQuery.delayStatus;
  const rateLimited = snapshotQuery.rateLimited;
  const hasError = Boolean(snapshotQuery.error);
  const showSkeleton = snapshotQuery.isInitialLoading && !snapshot;

  const changeText =
    snapshot?.change !== null && snapshot?.change !== undefined
      ? `${snapshot.change > 0 ? "+" : ""}${formatNumber(snapshot.change)}`
      : "-";
  const changeRateText =
    snapshot?.changeRate !== null && snapshot?.changeRate !== undefined
      ? `${snapshot.changeRate > 0 ? "+" : ""}${snapshot.changeRate.toFixed(2)}%`
      : "-";

  const statusBadges: { key: string; label: string; tone: keyof typeof statusClassMap }[] = [];

  if (delayStatus === "delayed") {
    statusBadges.push({ key: "delay", label: "지연", tone: "warning" });
  }
  if (delayStatus === "timeout") {
    statusBadges.push({ key: "timeout", label: "재시도", tone: "danger" });
  }
  if (rateLimited) {
    statusBadges.push({ key: "rate", label: "제한", tone: "warning" });
  }
  if (hasError) {
    statusBadges.push({ key: "error", label: "오류", tone: "danger" });
  }

  const statusNote = (() => {
    if (delayStatus === "timeout") {
      return "지연됨 · 수동 새로고침 필요";
    }
    if (delayStatus === "delayed") {
      return "응답 지연 감지";
    }
    if (rateLimited) {
      return "요청 제한으로 최근 가격 표시";
    }
    if (hasError) {
      return "마지막 정상 가격을 표시합니다";
    }
    return null;
  })();

  if (showSkeleton) {
    return (
      <div className={className}>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">현재가</p>
        <Skeleton className="mt-2 h-10 w-2/3" />
        <Skeleton className="mt-3 h-4 w-3/4" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">현재가</p>
          <p className={`text-3xl font-semibold ${priceClass(snapshot?.change)}`}>
            {formatPriceValue(snapshot?.currentPrice)}
          </p>
        </div>
        {statusBadges.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2">
            {statusBadges.map((status) => (
              <span
                key={status.key}
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                  statusClassMap[status.tone]
                )}
              >
                {status.label}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        전일 {formatPriceValue(snapshot?.previousClose)} · 변동 {changeText} ({changeRateText})
      </p>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        {snapshot && snapshotQuery.dataUpdatedAt && (
          <span className="text-zinc-500 dark:text-zinc-400">
            업데이트: {new Date(snapshotQuery.dataUpdatedAt).toLocaleTimeString("ko-KR")}
          </span>
        )}
        {statusNote && (
          <span className="text-amber-600 dark:text-amber-400">
            {statusNote}
          </span>
        )}
      </div>
      {hasError && !snapshot && (
        <p className="text-xs text-rose-500 dark:text-rose-300">
          실시간 시세를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </div>
  );
}
