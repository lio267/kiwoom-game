"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  Customized,
} from "recharts";
import { Candle } from "@/lib/type/candle";

interface CandleChartProps {
  data: Candle[];
  height?: number;
}

type CandleShapesProps = {
  data: Candle[];
  xAxisMap?: Record<
    string,
    { scale: (value: string) => number; bandwidth?: () => number }
  >;
  yAxisMap?: Record<string, { scale: (value: number) => number }>;
  offset?: { left: number; top: number };
};

const CandleShapes = ({
  data,
  xAxisMap = {},
  yAxisMap = {},
  offset = { left: 0, top: 0 },
}: CandleShapesProps) => {
  const xAxisKey = Object.keys(xAxisMap)[0];
  const yAxisKey = Object.keys(yAxisMap)[0];
  const xAxis = xAxisMap[xAxisKey];
  const yAxis = yAxisMap[yAxisKey];

  if (
    !xAxis ||
    !yAxis ||
    typeof xAxis.scale !== "function" ||
    typeof yAxis.scale !== "function"
  ) {
    return null;
  }

  const bandwidth =
    typeof xAxis.bandwidth === "function" ? xAxis.bandwidth() : 8;
  const candleWidth = Math.max(3, bandwidth * 0.6);

  return (
    <g>
      {data.map((item) => {
        const xValue = xAxis.scale(item.date);
        const xCenter = xValue + offset.left + bandwidth / 2;
        const openY = yAxis.scale(item.open) + offset.top;
        const closeY = yAxis.scale(item.close) + offset.top;
        const highY = yAxis.scale(item.high) + offset.top;
        const lowY = yAxis.scale(item.low) + offset.top;

        const isBull = item.close >= item.open;
        const fill = isBull ? "#ef4444" : "#3b82f6";
        const bodyTop = isBull ? closeY : openY;
        const bodyBottom = isBull ? openY : closeY;
        const bodyHeight = Math.max(1, Math.abs(bodyBottom - bodyTop));

        return (
          <g key={item.date}>
            <line
              x1={xCenter}
              x2={xCenter}
              y1={highY}
              y2={lowY}
              stroke={fill}
              strokeWidth={1}
            />
            <rect
              x={xCenter - candleWidth / 2}
              y={Math.min(bodyTop, bodyBottom)}
              width={candleWidth}
              height={bodyHeight}
              fill={fill}
              stroke={fill}
              rx={1}
            />
          </g>
        );
      })}
    </g>
  );
};

export function CandleChart({ data, height = 420 }: CandleChartProps) {
  const chartData = useMemo(
    () =>
      data.map((item, index) => ({
        ...item,
        index,
      })),
    [data]
  );

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            interval={Math.floor(data.length / 6)}
          />
          <YAxis
            yAxisId="price"
            tick={{ fontSize: 12 }}
            domain={["dataMin", "dataMax"]}
            width={60}
            allowDecimals={false}
          />
          <YAxis
            yAxisId="volume"
            orientation="right"
            tickFormatter={(value) =>
              Number(value).toLocaleString("ko-KR", {
                notation: "compact",
              })
            }
            width={60}
          />
          <Tooltip
            formatter={(value: number | string, name) => {
              const numeric = typeof value === "number" ? value : Number(value);
              if (name === "volume") {
                return [numeric.toLocaleString("ko-KR"), "거래량"];
              }
              return [numeric.toLocaleString("ko-KR"), name];
            }}
            labelFormatter={(label) => `날짜: ${label}`}
          />
          <Bar
            dataKey="volume"
            yAxisId="volume"
            fill="#cbd5f5"
            opacity={0.5}
            maxBarSize={20}
          />
          <Customized component={<CandleShapes data={chartData} />} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
