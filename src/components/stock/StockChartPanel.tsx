"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipProps, BarProps } from "recharts";
import type { ReactElement } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import type { ChartTimeframe } from "@/types";
import type { ChartDataItem } from "@/store/selectedStockStore";
import {
  intervalToTimeframe,
  useChartSettings,
} from "@/store/chartSettingsStore";
import { formatNumber, cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

// ─────────────────────────────────────────────────────────────
// 8050 토스트 throttle (10분에 1회)
// ─────────────────────────────────────────────────────────────
const TOAST_THROTTLE_MS = 10 * 60_000;
const toastTimestamps = new Map<string, number>();

function canShowToast(key: string): boolean {
  const last = toastTimestamps.get(key);
  const now = Date.now();
  if (!last || now - last >= TOAST_THROTTLE_MS) {
    toastTimestamps.set(key, now);
    return true;
  }
  return false;
}

const timeframeLabel: Record<ChartTimeframe, string> = {
  MINUTE: "분봉",
  DAY: "일봉",
  WEEK: "주봉",
  MONTH: "월봉",
  YEAR: "년봉",
};

const timeframes: ChartTimeframe[] = ["MINUTE", "DAY", "WEEK", "MONTH", "YEAR"];

const MINUTE_WINDOW = 24 * 60; // 24시간(1분봉)
const DAY_WINDOW = 90; // 약 3개월
const WEEK_WINDOW = 52; // 1년
const MONTH_WINDOW = 36; // 3년
const YEAR_WINDOW = 10; // 최근 10년

const limitChartData = <T extends { date: string }>(
  data: T[],
  timeframe: ChartTimeframe
): T[] => {
  if (!data.length) {
    return data;
  }

  switch (timeframe) {
    case "MINUTE":
      return data.slice(-MINUTE_WINDOW);
    case "DAY":
      return data.slice(-DAY_WINDOW);
    case "WEEK":
      return data.slice(-WEEK_WINDOW);
    case "MONTH":
      return data.slice(-MONTH_WINDOW);
    case "YEAR":
      return data.slice(-YEAR_WINDOW);
    default:
      return data;
  }
};

const formatAxisLabel = (
  timeframe: ChartTimeframe,
  rawValue: string
) => {
  if (!rawValue) {
    return "";
  }

  if (timeframe === "MINUTE") {
    return rawValue.split(" ")[1] ?? rawValue.slice(-5);
  }

  if (timeframe === "DAY" || timeframe === "WEEK") {
    return rawValue.slice(5);
  }

  if (timeframe === "MONTH") {
    return rawValue.slice(0, 7); // YYYY-MM
  }

  if (timeframe === "YEAR") {
    return rawValue.slice(0, 4);
  }

  return rawValue;
};

const formatTooltipLabel = (
  timeframe: ChartTimeframe,
  rawLabel: string
) => {
  if (!rawLabel) {
    return "";
  }

  if (timeframe === "MINUTE") {
    return rawLabel;
  }

  if (timeframe === "DAY" || timeframe === "WEEK") {
    return rawLabel;
  }

  if (timeframe === "MONTH") {
    const [year, month] = rawLabel.split("-");
    return year && month
      ? `${year}년 ${Number(month)}월`
      : rawLabel;
  }

  if (timeframe === "YEAR") {
    return `${rawLabel.slice(0, 4)}년`;
  }

  return rawLabel;
};

const ensurePositiveNumber = (value: number | string) => {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) {
    return 0;
  }
  return Math.abs(numeric);
};

const formatPriceValue = (value: number | string) =>
  formatNumber(ensurePositiveNumber(value));

const formatYAxisTick = (value: number | string) =>
  new Intl.NumberFormat("ko-KR", {
    maximumFractionDigits: 0,
  }).format(ensurePositiveNumber(value));

type CandleShapeProps = {
  x?: number;
  width?: number;
  payload?: ChartDataItem;
  yAxis?: {
    scale?: (value: number) => number;
  };
};

const CandleShape = ({ x, width, payload, yAxis }: CandleShapeProps) => {
  if (typeof x !== "number" || typeof width !== "number" || !payload) {
    return null;
  }
  const scale = yAxis?.scale;
  if (typeof scale !== "function") {
    return null;
  }
  const openY = scale(payload.open);
  const closeY = scale(payload.close);
  const highY = scale(payload.high);
  const lowY = scale(payload.low);

  if (
    [openY, closeY, highY, lowY].some(
      (value) => typeof value !== "number" || Number.isNaN(value)
    )
  ) {
    return null;
  }

  const isRising = payload.close >= payload.open;
  const color = isRising ? "#16a34a" : "#ef4444";
  const centerX = x + width / 2;
  const bodyTop = Math.min(openY as number, closeY as number);
  const bodyBottom = Math.max(openY as number, closeY as number);
  const bodyHeight = Math.max(bodyBottom - bodyTop, 1);
  const bodyWidth = Math.max(width * 0.6, 4);

  return (
    <g>
      <line
        x1={centerX}
        x2={centerX}
        y1={highY as number}
        y2={lowY as number}
        stroke={color}
        strokeWidth={1.5}
      />
      <rect
        x={centerX - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        fill={color}
        rx={1}
        opacity={0.9}
      />
    </g>
  );
};

type BarShapeFn = Extract<
  BarProps["shape"],
  (props: unknown, ...rest: unknown[]) => ReactElement
>;
type BarShapeProps = BarShapeFn extends (
  props: infer P,
  ...rest: unknown[]
) => unknown
  ? P
  : never;

const renderCandleShape: BarShapeFn = (props: BarShapeProps) => (
  <CandleShape {...(props as CandleShapeProps)} />
);

export function StockChartPanel() {
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const chartTimeframe = useSelectedStockStore((state) => state.chartTimeframe);
  const setChartTimeframe = useSelectedStockStore(
    (state) => state.setChartTimeframe
  );
  const chartData = useSelectedStockStore((state) => state.chartData);
  const fetchChartData = useSelectedStockStore((state) => state.fetchChartData);
  const isFetchingChart = useSelectedStockStore(
    (state) => state.isFetchingChart
  );
  const intervalPreset = useChartSettings((state) => state.intervalPreset);
  const chartStyle = useChartSettings((state) => state.chartStyle);
  const showIndicators = useChartSettings((state) => state.showIndicators);
  const selectedCode = selectedStock?.code;
  const limitedData = useMemo(
    () => limitChartData(chartData, chartTimeframe),
    [chartData, chartTimeframe]
  );

  const chartPoints = useMemo(
    () =>
      limitedData.map((item) => ({
        ...item,
        rawDate: item.date,
        displayDate: formatAxisLabel(chartTimeframe, item.date),
      })),
    [limitedData, chartTimeframe]
  );
  const chartStyleLabel = chartStyle === "line" ? "라인" : "캔들";
  const indicatorLabel = showIndicators ? "ON" : "OFF";
  const tooltipFormatter: TooltipProps<number | string, string>["formatter"] = (
    value,
    _name,
    entry
  ) => {
    const dataKey = typeof entry?.dataKey === "string" ? entry.dataKey : undefined;
    if (dataKey === "volume") {
      return [`${formatNumber(value)}주`, "거래량"];
    }
    if (chartStyle === "candle" && entry?.payload) {
      const payload = entry.payload as ChartDataItem;
      return [
        `${formatPriceValue(value)}원`,
        `종가 (O:${formatPriceValue(payload.open)} · H:${formatPriceValue(payload.high)} · L:${formatPriceValue(payload.low)})`,
      ];
    }
    return [`${formatYAxisTick(value)}`, "종가"];
  };

  const priceDomain = useMemo(() => {
    if (chartTimeframe !== "MINUTE" || chartPoints.length === 0) {
      return ["auto", "auto"];
    }
    const prices = chartPoints.map((point) => point.close);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) {
      return ["auto", "auto"];
    }
    const padding = (max - min) * 0.05 || min * 0.01;
    return [min - padding, max + padding];
  }, [chartPoints, chartTimeframe]);

  useEffect(() => {
    const preset = intervalToTimeframe[intervalPreset];
    setChartTimeframe(preset);
  }, [intervalPreset, setChartTimeframe]);

  // ─────────────────────────────────────────────────────────
  // 차트 데이터 로드 (종목/타임프레임 변경 시 1회만)
  // ─────────────────────────────────────────────────────────
  const prevKeyRef = useRef<string | null>(null);
  const isManualRetryRef = useRef(false);

  const loadChartData = useCallback(async (reason: string) => {
    if (!selectedCode) {
      return;
    }

    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    console.log(`[Chart][REQ] id=${requestId} symbol=${selectedCode} timeframe=${chartTimeframe} reason=${reason}`);

    const startTime = Date.now();
    try {
      await fetchChartData(selectedCode, chartTimeframe);
      console.log(`[Chart][RES] id=${requestId} status=success durationMs=${Date.now() - startTime}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "차트 데이터를 불러오지 못했습니다.";
      const is8050 = message.includes("8050") || message.includes("인증");

      console.log(`[Chart][ERR] id=${requestId} code=${is8050 ? "8050" : "UNKNOWN"} message=${message} durationMs=${Date.now() - startTime}`);

      // 8050 토스트는 10분에 1회만
      if (is8050) {
        if (canShowToast("8050-error")) {
          toast.error("API 접근이 일시 제한되었습니다. 잠시 후 수동으로 재시도해 주세요.", {
            duration: 5000,
          });
        }
      } else {
        toast.error(message);
      }
    }
  }, [chartTimeframe, fetchChartData, selectedCode]);

  // 종목/타임프레임 변경 시 1회만 로드 (자동 폴링 없음)
  useEffect(() => {
    if (!selectedCode) {
      return;
    }
    const key = `${selectedCode}-${chartTimeframe}`;
    if (prevKeyRef.current === key) {
      return; // 동일한 요청은 무시
    }
    prevKeyRef.current = key;
    void loadChartData(isManualRetryRef.current ? "manual-retry" : "mount-or-change");
    isManualRetryRef.current = false;
  }, [selectedCode, chartTimeframe, loadChartData]);

  // 수동 재시도 핸들러
  const handleManualRetry = useCallback(() => {
    prevKeyRef.current = null; // 키 리셋하여 재요청 허용
    isManualRetryRef.current = true;
    void loadChartData("manual-retry");
  }, [loadChartData]);

  if (!selectedStock) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>차트</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-500">
            종목을 선택하면 차트가 표시됩니다.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>차트</CardTitle>
            {/* 수동 재시도 버튼 */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleManualRetry}
              disabled={isFetchingChart}
              className="h-8 px-2 text-xs"
            >
              <RefreshCw className={cn("h-3.5 w-3.5 mr-1", isFetchingChart && "animate-spin")} />
              {isFetchingChart ? "로딩..." : "새로고침"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <span>
              스타일{" "}
              <span className="font-semibold text-zinc-900 dark:text-white">
                {chartStyleLabel}
              </span>
            </span>
            <span>
              지표{" "}
              <span className="font-semibold text-zinc-900 dark:text-white">
                {indicatorLabel}
              </span>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {timeframes.map((tf) => (
            <Button
              key={tf}
              type="button"
              variant={chartTimeframe === tf ? "primary" : "outline"}
              onClick={() => setChartTimeframe(tf)}
            >
              {timeframeLabel[tf]}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="h-[360px]">
        {chartPoints.length === 0 ? (
          isFetchingChart ? (
            <div className="flex h-full flex-col justify-center gap-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-52 w-full" />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">
              차트 데이터가 없습니다.
            </div>
          )
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartPoints} margin={{ top: 12, right: 24, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e4e4e7" />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 12, fill: "#475467" }}
                minTickGap={12}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
              />
              <YAxis
                orientation="right"
                tickFormatter={(value) => formatYAxisTick(value)}
                tick={{ fontSize: 12, fill: "#475467" }}
                axisLine={false}
                tickLine={false}
                width={70}
                domain={priceDomain}
                yAxisId="price"
              />
              <YAxis hide yAxisId="volume" orientation="left" domain={[0, "auto"]} />
              <Tooltip
                contentStyle={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(24,24,27,0.12)",
                  background: "rgba(255,255,255,0.95)",
                }}
                labelFormatter={(label, payload) => {
                  const rawValue =
                    payload && payload[0]
                      ? (payload[0].payload.rawDate as string)
                      : (label as string);
                  return formatTooltipLabel(chartTimeframe, rawValue);
                }}
                formatter={tooltipFormatter}
              />
              {showIndicators && (
                <Bar
                  yAxisId="volume"
                  dataKey="volume"
                  barSize={8}
                  fill="#c7d2fe"
                  radius={[2, 2, 0, 0]}
                  opacity={0.7}
                />
              )}
              {chartStyle === "candle" ? (
                <Bar
                  yAxisId="price"
                  dataKey="close"
                  barSize={12}
                  isAnimationActive={false}
                  shape={renderCandleShape}
                />
              ) : (
                <Line
                  yAxisId="price"
                  type="monotone"
                  dataKey="close"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
