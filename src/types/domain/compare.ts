export type ComparePeriod = "1W" | "1M" | "3M" | "6M";

export interface CompareHistoryPoint {
  date: string;
  percent: number;
  /** 해당 날짜의 종가 */
  close: number;
}

export interface CompareMetrics {
  price: number;
  changeRate: number;
  marketCap: number;
  /** PER - null이면 데이터 없음 */
  per: number | null;
  /** PBR - null이면 데이터 없음 */
  pbr: number | null;
  /** ROE - null이면 데이터 없음 */
  roe: number | null;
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
