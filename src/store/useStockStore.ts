import { create } from "zustand";
import {
  DEFAULT_STOCK_CODE,
  DEFAULT_STOCK_NAME,
} from "@/lib/constants/kiwoom";
import { StockItem, Timeframe } from "@/lib/type/stock";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

interface StockState {
  selectedCode: string;
  selectedName: string;
  timeframe: Timeframe;
  stocks: StockItem[];
  connectionStatus: ConnectionStatus;
  realtimePrice: number | null;
  realtimeVolume: number | null;
  realtimeTime?: string;
  setSelected: (stock: StockItem) => void;
  setStocks: (list: StockItem[]) => void;
  setTimeframe: (timeframe: Timeframe) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  updateRealtime: (payload: {
    price?: number;
    volume?: number;
    time?: string;
  }) => void;
}

export const useStockStore = create<StockState>((set) => ({
  selectedCode: DEFAULT_STOCK_CODE,
  selectedName: DEFAULT_STOCK_NAME,
  timeframe: "DAY",
  stocks: [],
  connectionStatus: "disconnected",
  realtimePrice: null,
  realtimeVolume: null,
  realtimeTime: undefined,
  setSelected: (stock) =>
    set({
      selectedCode: stock.code,
      selectedName: stock.name,
      realtimePrice: null,
      realtimeVolume: null,
    }),
  setStocks: (list) => set({ stocks: list }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  updateRealtime: ({ price, volume, time }) =>
    set((state) => ({
      realtimePrice: price ?? state.realtimePrice,
      realtimeVolume: volume ?? state.realtimeVolume,
      realtimeTime: time ?? state.realtimeTime,
    })),
}));
