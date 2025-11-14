import { KIWOOM_ACCESS_TOKEN_KEY } from "@/lib/constants/kiwoom";

const TOKEN_EXPIRES_KEY = `${KIWOOM_ACCESS_TOKEN_KEY}_EXPIRES`;
const LEGACY_SESSION_KEY = "kwAccessToken";

export type TokenSnapshot = {
  token: string | null;
  expiresAt: number;
};

const isBrowser = () => typeof window !== "undefined";

export const readTokenSnapshot = (): TokenSnapshot => {
  if (!isBrowser()) {
    return { token: null, expiresAt: 0 };
  }

  const token =
    window.localStorage.getItem(KIWOOM_ACCESS_TOKEN_KEY) ||
    window.localStorage.getItem(LEGACY_SESSION_KEY) ||
    window.sessionStorage.getItem(LEGACY_SESSION_KEY);
  const expiresRaw = window.localStorage.getItem(TOKEN_EXPIRES_KEY);

  return {
    token,
    expiresAt: expiresRaw ? Number(expiresRaw) : 0,
  };
};

export const persistTokenSnapshot = (token: string, expiresAt: number) => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.setItem(KIWOOM_ACCESS_TOKEN_KEY, token);
  window.localStorage.setItem(LEGACY_SESSION_KEY, token);
  window.sessionStorage.setItem(LEGACY_SESSION_KEY, token);
  window.localStorage.setItem(TOKEN_EXPIRES_KEY, String(expiresAt));
};

export const clearTokenSnapshot = () => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.removeItem(KIWOOM_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_SESSION_KEY);
  window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
  window.localStorage.removeItem(TOKEN_EXPIRES_KEY);
};

export const getTokenExpiresKey = () => TOKEN_EXPIRES_KEY;

export const isBrowserEnvironment = isBrowser;
