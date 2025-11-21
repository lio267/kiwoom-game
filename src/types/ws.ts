export type MockRealtimeEvent =
  | {
      type: "trade";
      code: string;
      price: number;
      volume: number;
      side: "BUY" | "SELL";
      ts: number;
    }
  | {
      type: "price";
      code: string;
      price: number;
      ts: number;
    };
