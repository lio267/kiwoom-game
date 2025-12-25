"use client";

import { useMemo, useState } from "react";
import { SectionCard } from "@/components/common/SectionCard";
import { Tooltip } from "@/components/ui/tooltip";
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

/** 값이 없는지 확인 (null, undefined, NaN) */
const isValueMissing = (value: number | null | undefined): boolean => {
  return value === null || value === undefined || Number.isNaN(value);
};

/** 밸류에이션 지표인지 확인 */
const isValuationMetric = (key: SortKey): boolean => {
  return key === "per" || key === "pbr" || key === "roe";
};

/** 값에 따른 색상 클래스 반환 */
const getValueColorClass = (key: SortKey, value: number | null | undefined): string => {
  if (isValueMissing(value)) {
    return "text-slate-400 dark:text-zinc-400";
  }
  if (key === "changeRate") {
    if (value! > 0) return "text-emerald-600 dark:text-emerald-400 font-semibold";
    if (value! < 0) return "text-rose-600 dark:text-rose-400 font-semibold";
    return "text-slate-800 dark:text-zinc-100";
  }
  if (isValuationMetric(key)) {
    if (value! > 0) return "text-emerald-600 dark:text-emerald-400";
    if (value! < 0) return "text-rose-600 dark:text-rose-400";
    return "text-slate-800 dark:text-zinc-100";
  }
  return "text-slate-800 dark:text-zinc-100";
};

/** 미집계 상태 툴팁 문구 */
const getMissingValueTooltip = (key: SortKey): string => {
  if (isValuationMetric(key)) {
    return "상장 초기 종목은 재무지표가 아직 제공되지 않을 수 있어요";
  }
  return "현재 제공된 데이터가 없어 표시할 수 없어요";
};

/** 숫자 포맷터 */
const formatters: Record<SortKey, (value: number) => string> = {
  price: (v) => `${formatNumber(v)}원`,
  changeRate: (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}%`,
  marketCap: (v) => `${formatNumber(Math.round(v / 1_000_000_000))}억`,
  per: (v) => v.toFixed(1),
  pbr: (v) => v.toFixed(2),
  roe: (v) => `${v.toFixed(1)}%`,
  volume: (v) => `${formatNumber(Math.round(v / 1000))}백만`,
};

/** 지표별 설명 툴팁 */
const metricDescriptions: Record<SortKey, { title: string; description: string; tip?: string }> = {
  price: {
    title: "현재가",
    description: "현재 거래되고 있는 주식 가격",
    tip: "실시간 시세 기준",
  },
  changeRate: {
    title: "전일대비",
    description: "전일 종가 대비 현재가의 변동률",
    tip: "▲ 상승 / ▼ 하락",
  },
  marketCap: {
    title: "시가총액",
    description: "발행주식수 × 현재가로 계산한 기업의 시장 가치",
    tip: "기업 규모를 나타내는 대표 지표",
  },
  per: {
    title: "PER (주가수익비율)",
    description: "주가 ÷ 주당순이익(EPS). 주가가 이익의 몇 배인지 나타냄",
    tip: "낮을수록 저평가, 업종 평균과 비교 필요",
  },
  pbr: {
    title: "PBR (주가순자산비율)",
    description: "주가 ÷ 주당순자산(BPS). 주가가 순자산의 몇 배인지 나타냄",
    tip: "1 미만이면 자산가치보다 저평가된 상태",
  },
  roe: {
    title: "ROE (자기자본이익률)",
    description: "순이익 ÷ 자기자본 × 100. 자본 대비 이익 창출 능력",
    tip: "10% 이상이면 양호, 업종별 차이 있음",
  },
  volume: {
    title: "거래대금",
    description: "당일 총 거래된 금액 (거래량 × 체결가)",
    tip: "유동성을 나타내는 지표",
  },
};

const columns: Array<{
  key: SortKey;
  label: string;
  align?: "right" | "left";
}> = [
  { key: "price", label: "현재가", align: "right" },
  { key: "changeRate", label: "전일대비", align: "right" },
  { key: "marketCap", label: "시가총액", align: "right" },
  { key: "per", label: "PER", align: "right" },
  { key: "pbr", label: "PBR", align: "right" },
  { key: "roe", label: "ROE", align: "right" },
  { key: "volume", label: "거래대금", align: "right" },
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
  if (!active) return "↕";
  return dir === "asc" ? "↑" : "↓";
};

/** 미집계 상태 렌더링 (em dash + 툴팁) */
function MissingValueCell({ metricKey }: { metricKey: SortKey }) {
  return (
    <Tooltip content={getMissingValueTooltip(metricKey)} side="top">
      <span className="inline-flex cursor-help items-center gap-1 text-slate-400 dark:text-zinc-400">
        <span>—</span>
        <svg
          className="h-3.5 w-3.5 opacity-80"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
        </svg>
      </span>
    </Tooltip>
  );
}

/** 지표 셀 렌더링 (숫자 또는 미집계 상태) */
function renderMetricCell(
  key: SortKey,
  value: number | null | undefined
): React.ReactNode {
  if (isValueMissing(value)) {
    return <MissingValueCell metricKey={key} />;
  }
  const formatted = formatters[key](value!);
  const colorClass = getValueColorClass(key, value);
  return <span className={colorClass}>{formatted}</span>;
}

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
    if (!compareRows) return [];
    return [...compareRows].sort((a, b) => {
      const valueA = a.metrics[sortKey];
      const valueB = b.metrics[sortKey];
      if (valueA === null && valueB === null) return 0;
      if (valueA === null) return 1;
      if (valueB === null) return -1;
      if (valueA === valueB) return 0;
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
      {/* 빠른 정렬 프리셋 */}
      {hasEnoughSelection && stocks.length > 1 && !isLoading && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            빠른 정렬:
          </span>
          {[
            { key: "marketCap" as SortKey, dir: "desc" as const, label: "시총 높은순" },
            { key: "per" as SortKey, dir: "asc" as const, label: "PER 낮은순" },
            { key: "pbr" as SortKey, dir: "asc" as const, label: "PBR 낮은순" },
            { key: "roe" as SortKey, dir: "desc" as const, label: "ROE 높은순" },
            { key: "changeRate" as SortKey, dir: "desc" as const, label: "수익률순" },
          ].map((preset) => {
            const isActive = sortKey === preset.key && sortDir === preset.dir;
            return (
              <button
                key={`${preset.key}-${preset.dir}`}
                type="button"
                onClick={() => {
                  setSortKey(preset.key);
                  setSortDir(preset.dir);
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                  isActive
                    ? "border-[#3182F6] bg-[#3182F6] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
      {isLoading && (
        <p className="py-8 text-center text-sm text-zinc-500">
          데이터를 불러오는 중입니다...
        </p>
      )}
      {!isLoading && !hasEnoughSelection && (
        <p className="py-8 text-center text-sm text-zinc-500">
          종목을 선택하면 결과가 표시됩니다.
        </p>
      )}
      {!isLoading && hasEnoughSelection && compareRows && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-y-3">
            <thead>
              <tr className="text-left">
                <th className="pb-4 text-sm font-semibold text-slate-600 dark:text-zinc-400">
                  종목
                </th>
                {columns.map((column) => {
                  const desc = metricDescriptions[column.key];
                  return (
                    <th
                      key={column.key}
                      className={`pb-4 text-sm font-semibold ${
                        column.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      <Tooltip
                        content={
                          <div className="max-w-[200px] space-y-1">
                            <p className="font-semibold">{desc.title}</p>
                            <p className="text-xs opacity-90">{desc.description}</p>
                            {desc.tip && (
                              <p className="text-xs text-blue-200 dark:text-blue-300">
                                💡 {desc.tip}
                              </p>
                            )}
                          </div>
                        }
                        side="top"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(column.key)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors dark:text-zinc-400 dark:hover:text-white"
                        >
                          {column.label}
                          <span
                            className={cn(
                              "text-xs",
                              sortKey === column.key
                                ? "text-[#3182F6] dark:text-blue-400"
                                : "text-slate-400"
                            )}
                          >
                            {sortIcon(sortKey === column.key, sortDir)}
                          </span>
                        </button>
                      </Tooltip>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr
                  key={item.code}
                  className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-slate-300 dark:border-zinc-700 dark:bg-[#1C2128] dark:hover:border-zinc-600"
                >
                  <td className="rounded-l-2xl p-5">
                    <div className="text-base font-semibold text-slate-800 dark:text-white">
                      {item.name}
                    </div>
                    <div className="text-sm font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                      {item.code}
                    </div>
                  </td>
                  {columns.map((column, index) => (
                    <td
                      key={column.key}
                      className={cn(
                        "p-5 text-base",
                        column.align === "right" ? "text-right" : "text-left",
                        index === columns.length - 1 ? "rounded-r-2xl" : ""
                      )}
                    >
                      {renderMetricCell(column.key, item.metrics[column.key])}
                    </td>
                  ))}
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
        <div className="mt-4 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-4 text-xs dark:border-zinc-700 dark:bg-[#161B22]">
          <p className="font-medium text-zinc-700 dark:text-zinc-200">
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
