import axios from "axios";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom";
import { ensureKiwoomAccessToken } from "@/hooks/useKiwoomToken";

const MAX_RETRY = 3;

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const isSuccessCode = (code?: number | string) =>
  code === undefined || Number(code ?? 1) === 0;

export async function requestKiwoom<T>(
  apiId: string,
  path: string,
  body?: Record<string, unknown>
): Promise<T> {
  let attempt = 0;
  let token = await ensureKiwoomAccessToken();

  while (attempt < MAX_RETRY) {
    try {
      const { data } = await axios.post<T>(
        `${KIWOOM_API_BASE_URL}${path}`,
        body ?? {},
        {
          headers: {
            "Content-Type": "application/json;charset=UTF-8",
            Authorization: `Bearer ${token}`,
            "api-id": apiId,
          },
        }
      );

      const returnCode = (data as { return_code?: number | string } | null)
        ?.return_code;
      if (!isSuccessCode(returnCode)) {
        throw new Error(
          (data as { return_msg?: string } | null)?.return_msg ||
            "Kiwoom API error"
        );
      }

      return data;
    } catch (error: unknown) {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;

      if (status === 401) {
        attempt += 1;
        token = await ensureKiwoomAccessToken(true);
        continue;
      }

      if (status === 429 && attempt < MAX_RETRY - 1) {
        const delay = Math.min(15_000, 1_000 * Math.pow(3, attempt));
        console.warn(
          `[Kiwoom] 429 rate limit. retrying in ${delay / 1000}s (attempt ${
            attempt + 1
          })`
        );
        await sleep(delay);
        attempt += 1;
        continue;
      }

      throw error;
    }
  }

  throw new Error("Kiwoom request retry limit exceeded.");
}
