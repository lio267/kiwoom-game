import { requestKiwoomTokenFromServer } from "./server-token-request";
import { isTokenValid } from "./token-utils";

let serverSnapshot: { token: string | null; expiresAt: number } = {
  token: null,
  expiresAt: 0,
};

let serverTokenPromise: Promise<string> | null = null;

export async function ensureServerKiwoomAccessToken(
  force = false
): Promise<string> {
  if (!force && isTokenValid(serverSnapshot.token, serverSnapshot.expiresAt)) {
    return serverSnapshot.token as string;
  }

  if (!serverTokenPromise) {
    serverTokenPromise = requestKiwoomTokenFromServer()
      .then(({ token, expiresAt }) => {
        serverSnapshot = { token, expiresAt };
        return token;
      })
      .finally(() => {
        serverTokenPromise = null;
      });
  }

  return serverTokenPromise;
}

export async function ensureServerKiwoomTokenSnapshot() {
  await ensureServerKiwoomAccessToken();
  return serverSnapshot;
}
