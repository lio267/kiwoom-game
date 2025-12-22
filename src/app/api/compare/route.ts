import { NextResponse } from "next/server";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import type { CompareApiResponse } from "@/types";
import {
  fetchCompareStocksData,
  resolvePeriod,
} from "@/app/api/compare/service";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
import { isValidStockCode } from "@/lib/security/validation";

export async function GET(request: Request) {
  // Rate Limiting 체크
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(
    `compare:${clientIp}`,
    RATE_LIMITS.DEFAULT
  );

  if (!rateLimitResult.success) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const codesParam = searchParams.get("codes");
  const period = resolvePeriod(searchParams.get("period"));

  if (!codesParam) {
    return NextResponse.json(
      { error: "codes query parameter is required" },
      { status: 400 }
    );
  }

  // 코드 파싱 및 검증
  const rawCodes = codesParam
    .split(",")
    .map((code) => code.trim())
    .filter(Boolean);

  // 유효한 주식코드만 필터링 (6자리 숫자)
  const validCodes = rawCodes.filter(isValidStockCode);

  // 중복 제거 및 최대 5개 제한
  const codes = Array.from(new Set(validCodes)).slice(0, 5);

  if (codes.length < 2) {
    return NextResponse.json(
      { error: "유효한 종목코드가 2개 이상 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const data = await fetchCompareStocksData(codes, period);

    const payload: CompareApiResponse = {
      period,
      data,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[compare API] Error:", error);
    return NextResponse.json(
      { error: "종목 비교 데이터 조회에 실패했습니다." },
      { status: 500 }
    );
  }
}
