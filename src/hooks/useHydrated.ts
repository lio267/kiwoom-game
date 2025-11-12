"use client";

import { useEffect, useState } from "react";

/**
 * Returns true once the component has hydrated on the client.
 * Useful for deferring UI changes that would desync SSR and CSR output.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return hydrated;
}
