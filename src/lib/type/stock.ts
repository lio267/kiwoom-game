import type { ChartTimeframe } from "@/types/chart";

export interface StockItem {
  code: string;
  name: string;
  market: string;
}

export type Timeframe = ChartTimeframe;
