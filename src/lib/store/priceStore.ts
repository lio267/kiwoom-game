import { create } from "zustand";

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

export type PricePoint = {
  price: number;
  rawTime: string;
  timeLabel: string;
  timestamp: number;
};

const MAX_PRICE_POINTS = 100;

type PriceStore = {
  prices: PricePoint[];
  connectionStatus: ConnectionStatus;
  pushPrice: (point: Omit<PricePoint, "timestamp"> & { timestamp?: number }) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  reset: () => void;
};

export const usePriceStore = create<PriceStore>((set) => ({
  prices: [],
  connectionStatus: "disconnected",
  pushPrice: (point) =>
    set((state) => {
      const next: PricePoint[] = [
        ...state.prices,
        {
          ...point,
          timestamp: point.timestamp ?? Date.now(),
        },
      ];
      if (next.length > MAX_PRICE_POINTS) {
        next.splice(0, next.length - MAX_PRICE_POINTS);
      }
      return { prices: next };
    }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  reset: () =>
    set({
      prices: [],
      connectionStatus: "disconnected",
    }),
}));

export { MAX_PRICE_POINTS };
