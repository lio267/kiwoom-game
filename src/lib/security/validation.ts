/**
 * 입력값 검증 유틸리티
 * 보안 취약점 방지를 위한 검증 함수들
 */

/** 주식코드 형식 검증 (6자리 숫자) */
export function isValidStockCode(code: unknown): code is string {
  if (typeof code !== "string") return false;
  // 한국 주식코드: 6자리 숫자
  return /^[0-9]{6}$/.test(code);
}

/** 주식코드 배열 검증 */
export function validateStockCodes(
  codes: unknown,
  maxCount = 10
): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];

  if (!Array.isArray(codes)) {
    return { valid, invalid };
  }

  for (const code of codes.slice(0, maxCount)) {
    if (isValidStockCode(code)) {
      valid.push(code);
    } else if (typeof code === "string") {
      invalid.push(code);
    }
  }

  return { valid, invalid };
}

/** 검색어 검증 */
export function isValidSearchQuery(query: unknown): query is string {
  if (typeof query !== "string") return false;
  const trimmed = query.trim();
  // 최소 1자, 최대 50자
  if (trimmed.length < 1 || trimmed.length > 50) return false;
  // 허용 문자: 한글, 영문, 숫자, 공백
  return /^[가-힣a-zA-Z0-9\s]+$/.test(trimmed);
}

/** 검색어 정제 (XSS 방지) */
export function sanitizeSearchQuery(query: string): string {
  return query
    .trim()
    .replace(/[<>'"&]/g, "") // HTML 특수문자 제거
    .slice(0, 50);
}

/** 페이지 번호 검증 */
export function isValidPageNumber(page: unknown): page is number {
  if (typeof page === "string") {
    const parsed = parseInt(page, 10);
    return !isNaN(parsed) && parsed >= 1 && parsed <= 1000;
  }
  if (typeof page === "number") {
    return Number.isInteger(page) && page >= 1 && page <= 1000;
  }
  return false;
}

/** 기간 타입 검증 */
export function isValidPeriod(
  period: unknown
): period is "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y" {
  const validPeriods = ["1M", "3M", "6M", "1Y", "3Y", "5Y"];
  return typeof period === "string" && validPeriods.includes(period);
}

/** API 응답용 에러 메시지 (민감 정보 숨김) */
export function getSafeErrorMessage(
  error: unknown,
  fallback = "요청을 처리할 수 없습니다."
): string {
  // 프로덕션에서는 상세 에러 숨김
  if (process.env.NODE_ENV === "production") {
    return fallback;
  }

  // 개발환경에서만 상세 에러 표시
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

/** 안전한 JSON 파싱 */
export function safeJsonParse<T>(
  json: string,
  fallback: T
): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}
