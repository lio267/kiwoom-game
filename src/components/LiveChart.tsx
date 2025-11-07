"use client";

import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePriceStore } from "@/lib/store/priceStore";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

export default function LiveChart() {
  const prices = usePriceStore((state) => state.prices);
  const latestPrice = prices.at(-1)?.price;

  const chartData = useMemo(
    () => ({
      labels: prices.map((point, index) => point.timeLabel || `${index + 1}`),
      datasets: [
        {
          label: "체결가",
          data: prices.map((point) => point.price),
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.15)",
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 0,
          fill: true,
        },
      ],
    }),
    [prices]
  );

  const chartOptions = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 200,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${context.parsed.y?.toLocaleString?.("ko-KR") ?? context.parsed.y} 원`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            maxTicksLimit: 8,
          },
        },
        y: {
          grid: {
            color: "#e4e4e7",
          },
          ticks: {
            callback: (value) =>
              typeof value === "number"
                ? value.toLocaleString("ko-KR")
                : value,
          },
        },
      },
    }),
    []
  );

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
          <Line data={chartData} options={chartOptions} />
        )}
      </CardContent>
    </Card>
  );
}
