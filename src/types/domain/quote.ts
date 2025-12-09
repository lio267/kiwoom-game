import type { ChartTimeframe } from "./common";

export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface YearMarker {
  idx: number;
  year: string;
}

export interface StockItem {
  code: string;
  name: string;
  market: string;
}

export type Timeframe = ChartTimeframe;

export interface StockSnapshot {
  code: string;
  name: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changeRate: number;
  volume: number;
  rateLimited?: boolean;
}

export interface Industry {
  id: string;
  name: string;
}

export interface StockInfoItem {
  code: string;
  name: string;
  marketName: string;
  marketCode?: string;
  lastPrice?: string;
  regDay?: string;
  listCount?: string;
  auditInfo?: string;
  state?: string;
  nxtEnable?: string;
  orderWarning?: string;
}
