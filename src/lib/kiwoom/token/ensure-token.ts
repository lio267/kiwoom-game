import {
  isBrowserEnvironment,
  persistTokenSnapshot,
  readTokenSnapshot,
  TokenSnapshot,
} from "./token-storage";
import { isTokenValid } from "./token-utils";
import { requestKiwoomToken } from "./token-request";

let tokenPromise: Promise<string> | null = null;

const readSnapshot = (): TokenSnapshot => readTokenSnapshot();

export async function ensureKiwoomAccessToken(force = false): Promise<string> {
  if (!isBrowserEnvironment()) {
    throw new Error("Kiwoom token is only available in the browser");
  }

  if (!force) {
    const { token, expiresAt } = readSnapshot();
    if (isTokenValid(token, expiresAt)) {
      return token as string;
    }
  }

  if (!tokenPromise) {
    tokenPromise = requestKiwoomToken()
      .then(({ token, expiresAt }) => {
        persistTokenSnapshot(token, expiresAt);
        return token;
      })
      .finally(() => {
        tokenPromise = null;
      });
  }

  return tokenPromise;
}
