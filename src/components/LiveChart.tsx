"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type AreaData,
  type UTCTimestamp,
} from "lightweight-charts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePriceStore } from "@/lib/store/priceStore";

export default function LiveChart() {
  const prices = usePriceStore((state) => state.prices);
  const latestPrice = prices.at(-1)?.price;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  const seriesData = useMemo<AreaData[]>(() => {
    return prices.map((point) => ({
      time: Math.floor(point.timestamp / 1000) as UTCTimestamp,
      value: point.price,
    }));
  }, [prices]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 240,
      layout: {
        background: { color: "#ffffff" },
        textColor: "#0f172a",
      },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, fixLeftEdge: true, fixRightEdge: true },
      grid: {
        vertLines: { color: "#f1f5f9" },
        horzLines: { color: "#f1f5f9" },
      },
    });

    const series = chart.addAreaSeries({
      lineColor: "#2563eb",
      topColor: "rgba(37,99,235,0.25)",
      bottomColor: "rgba(37,99,235,0.05)",
      lineWidth: 2,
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
  }, []);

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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg">
          <span>삼성전자 (005930) 실시간 체결가</span>
          <span className="text-base font-semibold text-blue-600 dark:text-blue-400">
            {latestPrice ? `${latestPrice.toLocaleString()} 원` : "-"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {prices.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            실시간 데이터를 수신하는 중입니다...
          </div>
        ) : (
          <div ref={containerRef} className="h-full w-full" />
        )}
      </CardContent>
    </Card>
  );
}
