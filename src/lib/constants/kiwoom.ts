export const KIWOOM_ACCESS_TOKEN_KEY = "KIWOOM_ACCESS_TOKEN";

// Production URLs as fallback - ensure .env.local overrides if needed
export const KIWOOM_API_BASE_URL =
  process.env.NEXT_PUBLIC_KIWOOM_API_URL ?? "https://api.kiwoom.com";

export const KIWOOM_WS_URL =
  process.env.NEXT_PUBLIC_KIWOOM_WS_URL ??
  "wss://api.kiwoom.com:10000/api/dostk/websocket";

export const DEFAULT_STOCK_CODE =
  process.env.NEXT_PUBLIC_KIWOOM_DEFAULT_CODE ?? "005930";
export const DEFAULT_STOCK_NAME =
  process.env.NEXT_PUBLIC_KIWOOM_DEFAULT_NAME ?? "삼성전자";
