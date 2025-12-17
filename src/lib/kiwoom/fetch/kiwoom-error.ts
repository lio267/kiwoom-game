export class KiwoomApiError extends Error {
  code?: number | string;
  isRetryable: boolean;
  errorType: "token" | "ip_restriction" | "rate_limit" | "unknown";

  constructor(message: string, code?: number | string) {
    super(message);
    this.name = "KiwoomApiError";
    this.code = code;

    const numericCode = typeof code === "string" || typeof code === "number"
      ? Number(code)
      : undefined;

    // 에러 타입 분류
    if (numericCode === 8050) {
      // 8050: 지정단말기 인증 실패 (IP 기반 - 재시도 무의미)
      this.errorType = "ip_restriction";
      this.isRetryable = false;
    } else if (numericCode === 8005 || numericCode === 8001) {
      // 8005: 토큰 무효, 8001: 앱키 검증 실패 (토큰 갱신 후 재시도 가능)
      this.errorType = "token";
      this.isRetryable = true;
    } else if (numericCode === 429) {
      // Rate limit
      this.errorType = "rate_limit";
      this.isRetryable = true;
    } else {
      this.errorType = "unknown";
      this.isRetryable = true;
    }
  }
}

export const isKiwoomSuccessCode = (code?: number | string) =>
  code === undefined || Number(code ?? 1) === 0;

/**
 * 8050 에러인지 확인 (IP 기반 제한 - 재시도 무의미)
 */
export const isIpRestrictionError = (error: unknown): boolean => {
  if (error instanceof KiwoomApiError) {
    return error.errorType === "ip_restriction";
  }
  const code = (error as { code?: number | string })?.code;
  return Number(code) === 8050;
};

/**
 * 토큰 관련 에러인지 확인 (갱신 후 재시도 가능)
 */
export const isTokenError = (error: unknown): boolean => {
  if (error instanceof KiwoomApiError) {
    return error.errorType === "token";
  }
  const code = (error as { code?: number | string })?.code;
  const numericCode = Number(code);
  return numericCode === 8005 || numericCode === 8001;
};
