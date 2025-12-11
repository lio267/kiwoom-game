export type IssuedToken = {
  token: string;
  expiresAt: number;
};

/**
 * 클라이언트에서 호출: 서버 API를 통해 토큰 발급
 * 키가 브라우저에 노출되지 않음
 */
export async function requestKiwoomToken(): Promise<IssuedToken> {
  const response = await fetch("/api/kiwoom/token", {
    method: "POST",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to fetch token from server");
  }

  const data = await response.json();

  if (!data.token) {
    throw new Error("Token is empty");
  }

  return {
    token: data.token,
    expiresAt: data.expiresAt ?? Date.now() + 60 * 60 * 1000,
  };
}
