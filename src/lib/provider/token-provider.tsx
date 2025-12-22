"use client";

import { PropsWithChildren, useEffect } from "react";

/**
 * 서버 API를 통해 토큰 갱신 요청
 * - 브라우저 → /api/kiwoom/token → 서버 → Kiwoom API
 * - Kiwoom API 직접 호출 금지 (EIP 인증 이슈)
 */
async function ensureTokenViaServer(): Promise<void> {
  const response = await fetch("/api/kiwoom/token", {
    method: "POST",
    headers: {
      "x-request-id": `token-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Token API error: ${response.status}`);
  }
}

export default function TokenProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    // 서버 API를 통해 토큰 갱신 (Kiwoom 직접 호출 금지)
    ensureTokenViaServer().catch((error) => {
      console.error("[TokenProvider] Failed to ensure token via server", error);
    });
  }, []);

  return <>{children}</>;
}
