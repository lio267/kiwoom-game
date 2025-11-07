import axios, { AxiosRequestConfig } from "axios";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/kiwoom/token";

const DEFAULT_PAPER_API = "https://openapivts.kiwoom.com:29443";
const DEFAULT_TOKEN_PATH = "/oauth2/token";

const kiwoomBaseUrl =
  process.env.NEXT_PUBLIC_KIWOOM_API_URL || DEFAULT_PAPER_API;
const tokenEndpoint = `${kiwoomBaseUrl}${
  process.env.NEXT_PUBLIC_KIWOOM_TOKEN_PATH || DEFAULT_TOKEN_PATH
}`;

const kiwoomClientKey = process.env.NEXT_PUBLIC_KIWOOM_CLIENT_KEY || "";
const kiwoomSecretKey = process.env.NEXT_PUBLIC_KIWOOM_SECRET_KEY || "";

type TokenResponse = {
  token: string;
  expires_dt: string;
  return_code: number | string;
  return_msg: string;
};

const isBrowser = () => typeof window !== "undefined";
const isSuccess = (code?: number | string) =>
  Number(code ?? 1) === 0;

export const kiwoomFetcher = axios.create({
  baseURL: kiwoomBaseUrl,
  headers: {
    "Content-Type": "application/json;charset=UTF-8",
  },
});

export const requestAccessToken = async (): Promise<string> => {
  const { data } = await axios.post<TokenResponse>(
    tokenEndpoint,
    {
      grant_type: "client_credentials",
      appkey: kiwoomClientKey,
      secretkey: kiwoomSecretKey,
    },
    {
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
      },
    }
  );

  if (!isSuccess(data.return_code)) {
    clearAccessToken();
    throw new Error(data.return_msg || "Failed to fetch Kiwoom access token");
  }

  if (isBrowser()) {
    setAccessToken(data.token);
  }

  return data.token;
};

export const ensureAccessToken = async () => {
  const cached = getAccessToken();
  if (cached) {
    return cached;
  }

  return requestAccessToken();
};

kiwoomFetcher.interceptors.request.use(async (config) => {
  if (!isBrowser()) {
    return config;
  }

  let token = getAccessToken();
  if (!token) {
    try {
      token = await requestAccessToken();
    } catch (error) {
      console.error("[KiwoomFetcher] Failed to fetch token", error);
    }
  }

  if (token) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    };
  }

  return config;
});

kiwoomFetcher.interceptors.response.use(
  async (response) => {
    const original = response.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    const code = (response.data as { return_code?: number | string } | null)
      ?.return_code;

    if (!original._retry && !isSuccess(code)) {
      try {
        original._retry = true;
        const token = await requestAccessToken();
        original.headers = {
          ...(original.headers || {}),
          Authorization: `Bearer ${token}`,
        };
        return kiwoomFetcher(original);
      } catch (error) {
        return Promise.reject(error);
      }
    }

    return response;
  },
  async (error) => {
    return Promise.reject(error);
  }
);
