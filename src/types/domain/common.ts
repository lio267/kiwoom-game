export type ChartTimeframe = "MINUTE" | "DAY" | "WEEK" | "MONTH" | "YEAR";

export type MinuteScope = "1" | "3" | "5" | "10" | "15" | "30" | "45" | "60";

export interface CandleQueryOptions {
  timeframe: ChartTimeframe;
  stockCode: string;
  minuteScope?: MinuteScope;
}
