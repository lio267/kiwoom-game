"use client";

import { useEffect } from "react";

type UsePollingOptions = {
  enabled?: boolean;
  immediate?: boolean;
};

export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  { enabled = true, immediate = true }: UsePollingOptions = {}
) {
  useEffect(() => {
    if (!enabled || intervalMs <= 0) {
      return;
    }

    let cancelled = false;
    let timerId: number | null = null;

    const invoke = async () => {
      try {
        await callback();
      } catch (error) {
        if (process.env.NODE_ENV !== "production") {
          console.error("[usePolling] callback error", error);
        }
      }
    };

    if (immediate) {
      void invoke();
    }

    timerId = window.setInterval(() => {
      if (cancelled) {
        return;
      }
      void invoke();
    }, intervalMs);

    return () => {
      cancelled = true;
      if (timerId !== null) {
        window.clearInterval(timerId);
      }
    };
  }, [callback, intervalMs, enabled, immediate]);
}
