// 서버 전용 상수 - 클라이언트에서 import 금지
import "server-only";

// Production URLs as fallback - ensure .env.local overrides if needed
export const KIWOOM_API_BASE_URL =
  process.env.NEXT_PUBLIC_KIWOOM_API_URL ?? "https://api.kiwoom.com";

export const KIWOOM_WS_URL =
  process.env.NEXT_PUBLIC_KIWOOM_WS_URL ??
  "wss://api.kiwoom.com:10000/api/dostk/websocket";
