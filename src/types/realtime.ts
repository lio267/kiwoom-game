export type RealtimeTradePayload = {
  price: number;
  volume: number;
  side: "BUY" | "SELL";
  timestamp: number;
};

export type RealtimePricePoint = {
  timestamp: number;
  price: number;
};

export type RealtimePollResponse = {
  code: string;
  name: string;
  market: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changeRate: number;
  volume: number;
  trades: RealtimeTradePayload[];
  priceHistory: RealtimePricePoint[];
  timestamp: number;
};
