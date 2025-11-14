export const TOKEN_SKEW_MS = 10_000; // 만료 10초 전 갱신

export const isTokenValid = (token?: string | null, expiresAt?: number) => {
  if (!token || !expiresAt) {
    return false;
  }
  return expiresAt - TOKEN_SKEW_MS > Date.now();
};
