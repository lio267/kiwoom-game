"use client";

import { useMemo, useState } from "react";
import { SectionCard } from "@/components/common/SectionCard";
import { cn, formatNumber } from "@/lib/utils";
import type { CompareStockResponse } from "@/types";

type SortKey =
  | "price"
  | "changeRate"
  | "marketCap"
  | "per"
  | "pbr"
  | "roe"
  | "volume";

const columns: Array<{
  key: SortKey;
  label: string;
  formatter: (value: number) => string;
  align?: "right" | "left";
}> = [
  {
    key: "price",
    label: "현재가",
    formatter: (value) => `${formatNumber(value)}원`,
    align: "right",
  },
  {
    key: "changeRate",
    label: "전일대비",
    formatter: (value) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`,
    align: "right",
  },
  {
    key: "marketCap",
    label: "시가총액",
    formatter: (value) => `${formatNumber(Math.round(value / 1_000_000_000))}억`,
    align: "right",
  },
  {
    key: "per",
    label: "PER",
    formatter: (value) => value.toFixed(1),
    align: "right",
  },
  {
    key: "pbr",
    label: "PBR",
    formatter: (value) => value.toFixed(2),
    align: "right",
  },
  {
    key: "roe",
    label: "ROE",
    formatter: (value) => `${value.toFixed(1)}%`,
    align: "right",
  },
  {
    key: "volume",
    label: "거래대금",
    formatter: (value) => `${formatNumber(Math.round(value / 1000))}백만`,
    align: "right",
  },
];

type CompareTableProps = {
  stocks: CompareStockResponse[];
  isLoading: boolean;
  isRefreshing: boolean;
  hasEnoughSelection: boolean;
  pendingCodes: string[];
  loadingStatuses: Record<string, "loading" | "delayed" | "timeout">;
};

const sortIcon = (active: boolean, dir: "asc" | "desc") => {
  if (!active) {
    return "↕";
  }
  return dir === "asc" ? "↑" : "↓";
};

export function CompareMetricsTable({
  stocks,
  isLoading,
  isRefreshing,
  hasEnoughSelection,
  pendingCodes,
  loadingStatuses,
}: CompareTableProps) {
  const compareRows = stocks.length > 0 ? stocks : null;
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(nextKey);
      setSortDir("desc");
    }
  };

  const sorted = useMemo(() => {
    if (!compareRows) {
      return [];
    }
    return [...compareRows].sort((a, b) => {
      const valueA = a.metrics[sortKey];
      const valueB = b.metrics[sortKey];
      if (valueA === valueB) {
        return 0;
      }
      const compare = valueA > valueB ? 1 : -1;
      return sortDir === "asc" ? compare : -compare;
    });
  }, [compareRows, sortDir, sortKey]);

  return (
    <SectionCard
      title="핵심 지표 비교"
      description="표 헤더를 눌러 정렬하고 컬러로 상승/하락을 빠르게 확인하세요."
      titleSpacing="relaxed"
    >
      {isLoading && (
        <p className="py-8 text-center text-sm text-zinc-500">
          데이터를 불러오는 중입니다...
        </p>
      )}
      {!isLoading && !hasEnoughSelection && (
        <p className="py-8 text-center text-sm text-zinc-500">
          최소 2개 이상의 종목을 선택하면 비교 결과가 표시됩니다.
        </p>
      )}
      {!isLoading && hasEnoughSelection && compareRows && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-zinc-500">
                <th className="pb-3 font-semibold">종목</th>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`pb-3 font-semibold ${
                      column.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-zinc-500"
                      >
                      {column.label}
                      <span
                        className={cn(
                          "text-[10px]",
                          sortKey === column.key ? "text-zinc-900 dark:text-zinc-200" : ""
                        )}
                      >
                        {sortIcon(sortKey === column.key, sortDir)}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr
                  key={item.code}
                  className="rounded-2xl border border-zinc-100 bg-white/40 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40"
                >
                  <td className="rounded-l-2xl p-4">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-50">
                      {item.name}
                    </div>
                    <div className="text-xs text-zinc-500">{item.code}</div>
                  </td>
                  {columns.map((column, index) => {
                    const rawValue = item.metrics[column.key];
                    const rendered = column.formatter(rawValue);
                    const isChange = column.key === "changeRate";
                    const color =
                      isChange && rawValue !== 0
                        ? rawValue > 0
                          ? "text-emerald-500"
                          : "text-rose-500"
                        : "text-zinc-900 dark:text-zinc-50";
                    return (
                      <td
                        key={column.key}
                        className={cn(
                          "p-4",
                          column.align === "right" ? "text-right" : "text-left",
                          index === columns.length - 1 ? "rounded-r-2xl" : ""
                        )}
                      >
                        <span className={color}>{rendered}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {isRefreshing && (
            <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-zinc-200 bg-white/90 px-3 py-1 text-xs font-medium text-zinc-500 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
              데이터 업데이트 중...
            </div>
          )}
        </div>
      )}
      {pendingCodes.length > 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-zinc-200/70 bg-white/60 p-4 text-xs text-zinc-500 dark:border-zinc-800/70 dark:bg-zinc-950/40">
          <p className="font-medium text-zinc-600 dark:text-zinc-300">
            아래 종목의 핵심 지표를 불러오는 중입니다.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {pendingCodes.map((code) => {
              const status = loadingStatuses[code] ?? "loading";
              const label =
                status === "timeout"
                  ? "데이터 지연"
                  : status === "delayed"
                    ? "로드 지연"
                    : "불러오는 중";
              return (
                <span
                  key={code}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1 font-mono text-[11px] font-medium dark:border-zinc-700"
                >
                  {code}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5",
                      status === "timeout"
                        ? "bg-rose-50 text-rose-500 dark:bg-rose-500/20 dark:text-rose-200"
                        : status === "delayed"
                          ? "bg-amber-50 text-amber-600 dark:bg-amber-500/20 dark:text-amber-200"
                          : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"
                    )}
                  >
                    {label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
