export interface StockItem {
  code: string;
  name: string;
  market: string;
}

export type Timeframe = "DAY" | "WEEK" | "MONTH" | "YEAR" | "MINUTE";
