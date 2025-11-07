import axios, { AxiosRequestConfig } from "axios";

const kiwoomEndpoint = process.env.NEXT_PUBLIC_KIWOOM_API_URL;
console.log(kiwoomEndpoint);

export const kiwoomFetcher = axios.create({
  baseURL: kiwoomEndpoint,
  headers: {
    "Content-Type": "application/json;charset=UTF-8",
  },
});

const kiwoomClientKey = process.env.NEXT_PUBLIC_KIWOOM_CLIENT_KEY || "";
const kiwoomSecretKey = process.env.NEXT_PUBLIC_KIWOOM_SECRET_KEY || "";
console.log(kiwoomClientKey, kiwoomSecretKey);

const refreshToken = async (): Promise<string | null> => {
  try {
    console.log(`${kiwoomEndpoint}/oauth2/token`);
    console.log({
      grant_type: "client_credentials", // grant_type
      appkey: kiwoomClientKey, // 앱키
      secretkey: kiwoomSecretKey, // 시크릿키
    });
    const { data } = await axios.post<{
      expires_dt: string;
      token_type: string;
      token: string;
      return_code: number;
      return_msg: string;
    }>(
      `${kiwoomEndpoint}/oauth2/token`,
      {
        grant_type: "client_credentials", // grant_type
        appkey: kiwoomClientKey, // 앱키
        secretkey: kiwoomSecretKey, // 시크릿키
      },
      {
        headers: {
          "Content-Type": "application/json;charset=UTF-8",
        },
      }
    );
    console.log(data);
    if (data.return_code !== 0) {
      console.log("Refresh Token fail..!");
      throw new Error("Refresh Token fail..!");
    }

    sessionStorage.setItem("kwAccessToken", data.token);
    const accessToken = data.token;

    return accessToken;
  } catch (e) {
    throw e;
  }
};

kiwoomFetcher.interceptors.request.use(async (config) => {
  const kwAccessToken = sessionStorage.getItem("kwAccessToken");

  if (kwAccessToken) {
    config.headers!.Authorization = `Bearer ${kwAccessToken || ""}`;
  }

  return config;
});

kiwoomFetcher.interceptors.response.use(
  async (response) => {
    const original = response.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    if (!original._retry && response.data.return_code !== 0) {
      try {
        original._retry = true;
        const accessToken = await refreshToken();
        if (accessToken) {
          original.headers = {
            ...(original.headers || {}),
            Authorization: `Bearer ${accessToken}`,
          };
          return kiwoomFetcher(original);
        }
      } catch (e) {
        console.error("Failed to retry request after token refresh:", e);
        return Promise.reject(e);
      }
    }
    return response;
  },
  async (error) => {
    return Promise.reject(error);
  }
);
