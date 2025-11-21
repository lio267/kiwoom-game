"use client";

import { create } from "zustand";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";
import type { RealtimePricePoint, RealtimeTradePayload } from "@/types/realtime";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "error";

export type StreamedStock = Pick<StockInfoItem, "code" | "name" | "marketName">;

export type RealtimeTrade = RealtimeTradePayload & {
  id: string;
};

export type PricePoint = RealtimePricePoint;

export type LogEntry = {
  id: string;
  message: string;
  timestamp: number;
};

type RealtimeState = {
  targetStock: StreamedStock | null;
  status: ConnectionStatus;
  lastPrice: number | null;
  lastUpdatedAt?: number;
  trades: RealtimeTrade[];
  priceHistory: PricePoint[];
  logs: LogEntry[];
  setTargetStock: (stock: StreamedStock | null) => void;
  setStatus: (status: ConnectionStatus) => void;
  setLastPrice: (price: number | null) => void;
  setTrades: (trades: RealtimeTradePayload[]) => void;
  setPriceSeries: (points: PricePoint[]) => void;
  pushTrade: (trade: Omit<RealtimeTrade, "id">) => void;
  pushPricePoint: (price: number) => void;
  pushLog: (message: string) => void;
  resetStream: () => void;
};

const MAX_TRADES = 60;
const MAX_LOGS = 80;
const MAX_PRICE_POINTS = 240;

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

const normalizeTrades = (trades: RealtimeTradePayload[]): RealtimeTrade[] =>
  trades
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp)
    .map((trade) => ({ ...trade, id: createId() }))
    .slice(0, MAX_TRADES);

const normalizeHistory = (points: PricePoint[]) =>
  points.slice(-MAX_PRICE_POINTS);

export const useRealtimeStore = create<RealtimeState>((set) => ({
  targetStock: null,
  status: "idle",
  lastPrice: null,
  lastUpdatedAt: undefined,
  trades: [],
  priceHistory: [],
  logs: [],

  setTargetStock: (stock) => {
    set({ targetStock: stock });
  },

  setStatus: (status) => set({ status }),

  setLastPrice: (price) =>
    set({
      lastPrice: price,
      lastUpdatedAt: price ? Date.now() : undefined,
    }),

  setTrades: (trades) =>
    set(() => ({
      trades: normalizeTrades(trades),
    })),

  setPriceSeries: (points) =>
    set(() => ({
      priceHistory: normalizeHistory(points),
    })),

  pushTrade: (trade) =>
    set((state) => {
      const next: RealtimeTrade = { ...trade, id: createId() };
      const trades = [next, ...state.trades].slice(0, MAX_TRADES);
      return { trades };
    }),

  pushPricePoint: (price) =>
    set((state) => {
      const point: PricePoint = { price, timestamp: Date.now() };
      const sliced = [...state.priceHistory, point];
      if (sliced.length > MAX_PRICE_POINTS) {
        sliced.splice(0, sliced.length - MAX_PRICE_POINTS);
      }
      return { priceHistory: sliced };
    }),

  pushLog: (message) =>
    set((state) => {
      const entry: LogEntry = { id: createId(), message, timestamp: Date.now() };
      const logs = [entry, ...state.logs].slice(0, MAX_LOGS);
      return { logs };
    }),

  resetStream: () =>
    set({
      lastPrice: null,
      lastUpdatedAt: undefined,
      trades: [],
      priceHistory: [],
    }),
}));
