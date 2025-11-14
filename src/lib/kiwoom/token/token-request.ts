import axios from "axios";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom";

const TOKEN_PATH = "/oauth2/token";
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

export type IssuedToken = {
  token: string;
  expiresAt: number;
};

export async function requestKiwoomToken(): Promise<IssuedToken> {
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

  return { token, expiresAt };
}
