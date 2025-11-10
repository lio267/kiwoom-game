import { useEffect, useState } from "react";
import axios from "axios";
import {
  KIWOOM_ACCESS_TOKEN_KEY,
  KIWOOM_API_BASE_URL,
} from "@/lib/constants/kiwoom";

const TOKEN_PATH = "/oauth2/token";
const TOKEN_EXPIRES_KEY = `${KIWOOM_ACCESS_TOKEN_KEY}_EXPIRES`;
const TOKEN_SKEW_MS = 10_000; // 만료 10초 전 갱신
const clientKey = process.env.NEXT_PUBLIC_KIWOOM_CLIENT_KEY ?? "";
const clientSecret = process.env.NEXT_PUBLIC_KIWOOM_SECRET_KEY ?? "";

type TokenResponse = {
  access_token?: string;
  token?: string;
  expires_in?: number;
  expires_dt?: string;
  return_code?: number | string;
  return_msg?: string;
};

const isBrowser = () => typeof window !== "undefined";

const readStoredToken = () => {
  if (!isBrowser()) {
    return { token: null, expiresAt: 0 };
  }
  const token = window.localStorage.getItem(KIWOOM_ACCESS_TOKEN_KEY);
  const expiresRaw = window.localStorage.getItem(TOKEN_EXPIRES_KEY);
  return {
    token,
    expiresAt: expiresRaw ? Number(expiresRaw) : 0,
  };
};

const persistToken = (token: string, expiresAt: number) => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.setItem(KIWOOM_ACCESS_TOKEN_KEY, token);
  window.localStorage.setItem(TOKEN_EXPIRES_KEY, String(expiresAt));
};

const isValid = (token?: string | null, expiresAt?: number) => {
  if (!token || !expiresAt) {
    return false;
  }
  return expiresAt - TOKEN_SKEW_MS > Date.now();
};

let tokenPromise: Promise<string> | null = null;

const requestToken = async (): Promise<string> => {
  const { data } = await axios.post<TokenResponse>(
    `${KIWOOM_API_BASE_URL}${TOKEN_PATH}`,
    {
      grant_type: "client_credentials",
      appkey: clientKey,
      secretkey: clientSecret,
    },
    {
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
      },
    }
  );

  if (Number(data.return_code ?? 0) !== 0) {
    throw new Error(data.return_msg || "Failed to issue Kiwoom token");
  }

  const token = data.access_token || data.token;
  if (!token) {
    throw new Error("Token is empty");
  }

  const expiresIn =
    data.expires_in && Number(data.expires_in) > 0
      ? Number(data.expires_in) * 1000
      : 60 * 60 * 1000;
  const expiresAt = Date.now() + expiresIn;
  persistToken(token, expiresAt);

  return token;
};

export async function ensureKiwoomAccessToken(force = false): Promise<string> {
  if (!isBrowser()) {
    throw new Error("Kiwoom token is only available in the browser");
  }

  if (!force) {
    const { token, expiresAt } = readStoredToken();
    if (isValid(token, expiresAt)) {
      return token as string;
    }
  }

  if (!tokenPromise) {
    tokenPromise = requestToken()
      .catch((error) => {
        throw error;
      })
      .finally(() => {
        tokenPromise = null;
      });
  }

  return tokenPromise;
}

export function useKiwoomToken() {
  const [{ token, loading }, setState] = useState<{
    token: string | null;
    loading: boolean;
  }>(() => {
    const { token: storedToken, expiresAt } = readStoredToken();
    return {
      token: isValid(storedToken, expiresAt) ? storedToken : null,
      loading: !isValid(storedToken, expiresAt),
    };
  });

  useEffect(() => {
    let active = true;
    if (!loading || !isBrowser()) {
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
