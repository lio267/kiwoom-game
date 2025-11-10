"use client";

import { PropsWithChildren, useEffect } from "react";
import { ensureKiwoomAccessToken } from "@/hooks/useKiwoomToken";

export default function TokenProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    ensureKiwoomAccessToken().catch((error) => {
      console.error("[TokenProvider] Failed to ensure token", error);
    });
  }, []);

  return <>{children}</>;
}
