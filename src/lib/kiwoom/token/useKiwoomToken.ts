"use client";

import { useEffect, useState } from "react";
import { ensureKiwoomAccessToken } from "./ensure-token";
import { isTokenValid } from "./token-utils";
import { readTokenSnapshot, isBrowserEnvironment } from "./token-storage";

export function useKiwoomToken() {
  const [{ token, loading }, setState] = useState<{
    token: string | null;
    loading: boolean;
  }>(() => {
    const { token: storedToken, expiresAt } = readTokenSnapshot();
    return {
      token: isTokenValid(storedToken, expiresAt) ? storedToken : null,
      loading: !isTokenValid(storedToken, expiresAt),
    };
  });

  useEffect(() => {
    let active = true;
    if (!loading || !isBrowserEnvironment()) {
      return () => {
        active = false;
      };
    }

    ensureKiwoomAccessToken()
      .then((next) => {
        if (active) {
          setState({ token: next, loading: false });
        }
      })
      .catch((error) => {
        console.error("[useKiwoomToken] Failed to fetch token", error);
        if (active) {
          setState({ token: null, loading: false });
        }
      });

    return () => {
      active = false;
    };
  }, [loading]);

  return { token, loading };
}
