/**
 * 서버 전용: 키움 API에 직접 토큰 요청
 *
 * 중요: IPv4 강제 + 상세 로깅이 적용된 hardened client 사용
 * - EIP(IPv4)로만 egress 되도록 보장
 * - 모든 요청에 resolvedIp, family 로그 출력
 */
import "server-only";

import { createHardenedAxiosClient, generateRequestId } from "../fetch/hardened-client";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom-server";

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

// 토큰 요청 전용 클라이언트 (baseURL 지정)
const tokenClient = createHardenedAxiosClient({
  baseURL: process.env.KIWOOM_AUTH_URL ?? KIWOOM_API_BASE_URL,
  timeout: 10_000,
});

/**
 * 서버 전용: 키움 API에 직접 토큰 요청
 * KIWOOM_CLIENT_KEY, KIWOOM_SECRET_KEY 환경변수 사용 (NEXT_PUBLIC 아님)
 *
 * @param clientRequestId - 클라이언트에서 전달받은 요청 ID (추적용)
 */
export async function requestKiwoomTokenFromServer(
  clientRequestId?: string
): Promise<IssuedToken> {
  const tokenPath = process.env.KIWOOM_TOKEN_PATH ?? "/oauth2/token";
  const clientKey = process.env.KIWOOM_CLIENT_KEY ?? "";
  const clientSecret = process.env.KIWOOM_SECRET_KEY ?? "";

  if (!clientKey || !clientSecret) {
    throw new Error(
      "Missing KIWOOM_CLIENT_KEY or KIWOOM_SECRET_KEY environment variables"
    );
  }

  const internalRequestId = generateRequestId();

  console.log(JSON.stringify({
    _type: "kiwoom_token_request",
    phase: "start",
    clientRequestId,
    internalRequestId,
    tokenPath,
    timestamp: new Date().toISOString(),
  }));

  const { data } = await tokenClient.post<TokenResponse>(
    tokenPath,
    {
      grant_type: "client_credentials",
      appkey: clientKey,
      secretkey: clientSecret,
    },
    {
      headers: {
        "x-client-request-id": clientRequestId,
      },
    }
  );

  const returnCode = Number(data.return_code ?? 0);

  if (returnCode !== 0) {
    const errorMsg = data.return_msg || "Failed to issue Kiwoom token";
    const is8050 = returnCode === 8050;

    console.error(JSON.stringify({
      _type: "kiwoom_token_request",
      phase: "error",
      clientRequestId,
      internalRequestId,
      returnCode,
      errorMessage: errorMsg,
      is8050,
      timestamp: new Date().toISOString(),
    }));

    throw new Error(`${errorMsg}[${returnCode}:${data.return_msg}]`);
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

  console.log(JSON.stringify({
    _type: "kiwoom_token_request",
    phase: "success",
    clientRequestId,
    internalRequestId,
    expiresIn: expiresIn / 1000,
    timestamp: new Date().toISOString(),
  }));

  return { token, expiresAt };
}
