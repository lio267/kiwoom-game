import axios from "axios";

type TokenResponse = {
  access_token?: string;
  token?: string;
  expires_in?: number;
  expires_dt?: string;
  return_code?: number | string;
  return_msg?: string;
};

export type IssuedToken = {
  token: string;
  expiresAt: number;
};

/**
 * 서버 전용: 키움 API에 직접 토큰 요청
 * KIWOOM_CLIENT_KEY, KIWOOM_SECRET_KEY 환경변수 사용 (NEXT_PUBLIC 아님)
 */
export async function requestKiwoomTokenFromServer(): Promise<IssuedToken> {
  // 함수 호출 시점에 환경변수 읽기 (캐시 방지)
  const authUrl = process.env.KIWOOM_AUTH_URL ?? "https://api.kiwoom.com";
  const tokenPath = process.env.KIWOOM_TOKEN_PATH ?? "/oauth2/token";
  const clientKey = process.env.KIWOOM_CLIENT_KEY ?? "";
  const clientSecret = process.env.KIWOOM_SECRET_KEY ?? "";

  if (!clientKey || !clientSecret) {
    throw new Error(
      "Missing KIWOOM_CLIENT_KEY or KIWOOM_SECRET_KEY environment variables"
    );
  }

  const { data } = await axios.post<TokenResponse>(
    `${authUrl}${tokenPath}`,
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

  return { token, expiresAt };
}
