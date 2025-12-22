// 클라이언트에서도 사용 가능한 안전한 상수들
// 주의: KIWOOM_API_BASE_URL, KIWOOM_WS_URL은 kiwoom-server.ts에서 import 할 것

export const KIWOOM_ACCESS_TOKEN_KEY = "KIWOOM_ACCESS_TOKEN";

export const DEFAULT_STOCK_CODE =
  process.env.NEXT_PUBLIC_KIWOOM_DEFAULT_CODE ?? "005930";
export const DEFAULT_STOCK_NAME =
  process.env.NEXT_PUBLIC_KIWOOM_DEFAULT_NAME ?? "삼성전자";
