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
  // 밸류에이션 지표 (ka10001에서 제공)
  per?: number;     // PER (주가수익비율)
  eps?: number;     // EPS (주당순이익)
  pbr?: number;     // PBR (주가순자산비율)
  roe?: number;     // ROE (자기자본이익률)
  bps?: number;     // BPS (주당순자산)
  marketCap?: number; // 시가총액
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
