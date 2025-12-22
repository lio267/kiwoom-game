import { createStore } from "zustand/vanilla";
import type { Candle, ChartTimeframe, StockInfoItem } from "@/types";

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

// ─────────────────────────────────────────────────────────────
// 서버 API 호출 함수 (Kiwoom 직접 호출 금지)
// ─────────────────────────────────────────────────────────────

interface QuoteApiResponse {
  code: string;
  name: string;
  price: number;
  volume: number;
  change: number;
  changeRate: number;
  previousClose: number;
  message?: string;
}

interface ChartApiResponse {
  data: {
    candles: Candle[];
  } | null;
  error?: { message: string };
}

async function fetchSnapshotFromServer(code: string) {
  const response = await fetch(`/api/kiwoom/quote/${code}`, {
    headers: {
      "x-request-id": `store-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as QuoteApiResponse;
    throw new Error(errorData.message || `Quote API error: ${response.status}`);
  }

  const data = await response.json() as QuoteApiResponse;
  return {
    currentPrice: data.price,
    previousClose: data.previousClose,
    change: data.change,
    changeRate: data.changeRate,
    volume: data.volume,
  };
}

async function fetchChartFromServer(code: string, timeframe: ChartTimeframe): Promise<Candle[]> {
  const response = await fetch(`/api/chart/${code}?timeframe=${timeframe}`, {
    headers: {
      "x-request-id": `store-chart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({})) as ChartApiResponse;
    throw new Error(errorData.error?.message || `Chart API error: ${response.status}`);
  }

  const data = await response.json() as ChartApiResponse;
  return data.data?.candles ?? [];
}

// ─────────────────────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────────────────────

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
      // 서버 API 경유로 조회 (Kiwoom 직접 호출 금지)
      const snapshot = await fetchSnapshotFromServer(code);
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
      // 서버 API 경유로 조회 (Kiwoom 직접 호출 금지)
      const candles = await fetchChartFromServer(code, tf);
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
