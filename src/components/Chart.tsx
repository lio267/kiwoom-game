"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
} from "lightweight-charts";
import { Candle } from "@/lib/type/candle";

interface CandleChartProps {
  data: Candle[];
  height?: number;
}

export function CandleChart({ data, height = 420 }: CandleChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const seriesData = useMemo<CandlestickData[]>(() => {
    return data
      .map((item) => ({
        time: item.date,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }))
      .filter(Boolean);
  }, [data]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height,
      layout: {
        background: { color: "#ffffff" },
        textColor: "#111827",
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      grid: {
        vertLines: { color: "#f1f5f9" },
        horzLines: { color: "#f1f5f9" },
      },
    });

    const series = chart.addCandlestickSeries({
      upColor: "#ef4444",
      downColor: "#3b82f6",
      wickUpColor: "#ef4444",
      wickDownColor: "#3b82f6",
      borderVisible: false,
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries.length) {
        return;
      }
      const { width } = entries[0].contentRect;
      chart.applyOptions({ width });
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height]);

  useEffect(() => {
    if (!seriesRef.current) {
      return;
    }
    if (seriesData.length === 0) {
      seriesRef.current.setData([]);
      return;
    }
    seriesRef.current.setData(seriesData);
    chartRef.current?.timeScale().fitContent();
  }, [seriesData]);

  const hasData = seriesData.length > 0;

  return (
    <div className="relative w-full rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {!hasData && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
          차트 데이터를 불러오는 중입니다...
        </p>
      )}
      <div
        ref={containerRef}
        className="w-full"
        style={{ height, opacity: hasData ? 1 : 0.15 }}
      />
    </div>
  );
}
