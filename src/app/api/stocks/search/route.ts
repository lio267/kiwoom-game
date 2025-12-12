// src/app/api/stocks/search/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { isSingleJamo, searchStocks } from "@/lib/search/stock-search";
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMITS,
} from "@/lib/security/rate-limit";
import { sanitizeSearchQuery } from "@/lib/security/validation";

const MAX_RESULTS = 20;
const MAX_KEYWORD_LENGTH = 30;

/**
 * GET /api/stocks/search?q=검색어
 * - 종목코드/종목명에 검색어가 포함된 종목 리스트 반환
 */
export async function GET(request: NextRequest) {
  // Rate Limiting 체크
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(
    `search:${clientIp}`,
    RATE_LIMITS.SEARCH
  );

  if (!rateLimitResult.success) {
    return NextResponse.json(
      { results: [], error: "요청이 너무 많습니다." },
      { status: 429 }
    );
  }

  const rawKeyword = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  // 입력값 검증 및 정제
  const keyword = sanitizeSearchQuery(rawKeyword).slice(0, MAX_KEYWORD_LENGTH);

  // 검색어 없으면 그냥 빈 리스트
  if (!keyword || keyword.length < 2 || isSingleJamo(keyword)) {
    return NextResponse.json({ results: [] });
  }

  try {
    // 1) 5분 캐시된 전체 종목 리스트 확보
    const stocks = await ensureStockUniverse();
    const sorted = searchStocks(keyword, stocks);
    const results = sorted.slice(0, MAX_RESULTS);

    // 검색 결과가 없으면 404 반환 (프론트에서 "결과 없음"으로 처리)
    if (results.length === 0) {
      return NextResponse.json({ results: [] }, { status: 404 });
    }

    return NextResponse.json({ results });
  } catch (error) {
    // 서버 로그에만 상세 에러 기록
    console.error("[/api/stocks/search] Error:", error);

    // 외부 API 호출 실패 시 502 반환
    return NextResponse.json(
      { results: [], error: "종목 검색에 실패했습니다." },
      { status: 502 }
    );
  }
}
