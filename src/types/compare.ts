export type ComparePeriod = "1W" | "1M" | "3M" | "6M";

export interface CompareHistoryPoint {
  date: string;
  percent: number;
}

export interface CompareMetrics {
  price: number;
  changeRate: number;
  marketCap: number;
  per: number;
  pbr: number;
  roe: number;
  volume: number;
}

export interface CompareStockSnapshot {
  code: string;
  name: string;
  market: string;
  metrics: CompareMetrics;
  history: Record<ComparePeriod, CompareHistoryPoint[]>;
}

export interface CompareStockResponse {
  code: string;
  name: string;
  market: string;
  metrics: CompareMetrics;
  history: CompareHistoryPoint[];
}

export interface CompareApiResponse {
  period: ComparePeriod;
  data: CompareStockResponse[];
}

export interface RecommendedStock {
  code: string;
  name: string;
  market: string;
  price: number;
  volume: number;
  tradingValue: number;
}
