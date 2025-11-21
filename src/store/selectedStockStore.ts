import { createStore } from "zustand/vanilla";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";
import { fetchCandleSeries, getStockSnapshot } from "@/lib/kiwoom-rest";
import type { ChartTimeframe } from "@/types/chart";
import type { Candle } from "@/lib/type/candle";

export interface ChartDataItem {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SelectedStockState {
  selectedStock: StockInfoItem | null;
  chartTimeframe: ChartTimeframe;
  chartData: ChartDataItem[];
  isFetchingChart: boolean;
  isFetchingPrice: boolean;
  price?: number | null;
  previousClose?: number | null;
  change?: number | null;
  changeRate?: number | null;
  volume?: number | null;
  priceUpdatedAt?: string;
  setSelectedStock: (stock: StockInfoItem | null) => void;
  setChartTimeframe: (timeframe: ChartTimeframe) => void;
  fetchRealTimePrice: (code: string) => Promise<void>;
  fetchChartData: (code: string, timeframe?: ChartTimeframe) => Promise<void>;
}

const mapChartData = (rows: Candle[]): ChartDataItem[] =>
  rows.map((row) => ({
    date: row.date,
    open: row.open,
    high: row.high,
    low: row.low,
    close: row.close,
    volume: row.volume,
  }));

let lastPriceCode: string | null = null;
let lastChartKey: string | null = null;

export const selectedStockStore = createStore<SelectedStockState>((set, get) => ({
  selectedStock: null,
  chartTimeframe: "DAY",
  chartData: [],
  isFetchingChart: false,
  isFetchingPrice: false,
  price: null,
  previousClose: null,
  change: null,
  changeRate: null,
  volume: null,
  priceUpdatedAt: undefined,

  setSelectedStock: (stock) => {
    const current = get().selectedStock;
    const isSame = current?.code && stock?.code && current.code === stock.code;
    if (isSame) {
      return;
    }

    set({
      selectedStock: stock,
      price: null,
      previousClose: null,
      change: null,
      changeRate: null,
      volume: null,
      priceUpdatedAt: undefined,
    });

    lastPriceCode = null;
    lastChartKey = null;
  },

  setChartTimeframe: (timeframe) => {
    if (get().chartTimeframe === timeframe) {
      return;
    }
    set({ chartTimeframe: timeframe });
    lastChartKey = null;
  },

  fetchRealTimePrice: async (code: string) => {
    if (!code) {
      return;
    }

    if (lastPriceCode === code && get().isFetchingPrice === false) {
      return;
    }

    lastPriceCode = code;
    set({ isFetchingPrice: true });
    try {
      const snapshot = await getStockSnapshot(code);
      set({
        price: snapshot.currentPrice,
        previousClose: snapshot.previousClose,
        change: snapshot.change,
        changeRate: snapshot.changeRate,
        volume: snapshot.volume,
        priceUpdatedAt: new Date().toISOString(),
        isFetchingPrice: false,
      });
    } catch (error) {
      lastPriceCode = null;
      set({ isFetchingPrice: false });
      throw error;
    }
  },

  fetchChartData: async (code: string, timeframe?: ChartTimeframe) => {
    if (!code) {
      return;
    }

    const tf = timeframe ?? get().chartTimeframe;
    const key = `${code}-${tf}`;
    if (lastChartKey === key) {
      return;
    }
    lastChartKey = key;

    set({ isFetchingChart: true });
    try {
      const candles = await fetchCandleSeries(code, tf);
      set({
        chartData: mapChartData(candles),
        isFetchingChart: false,
      });
    } catch (error) {
      lastChartKey = null;
      set({ isFetchingChart: false });
      throw error;
    }
  },
}));
