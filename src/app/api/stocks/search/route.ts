// src/app/api/stocks/search/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";

const MAX_RESULTS = 20;

/**
 * GET /api/stocks/search?q=검색어
 * - 종목코드/종목명에 검색어가 포함된 종목 리스트 반환
 */
export async function GET(request: NextRequest) {
  const keyword = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  // 검색어 없으면 그냥 빈 리스트
  const isSingleJamo = /^[\u3130-\u318F]$/.test(keyword);

  if (!keyword || keyword.length < 2 || isSingleJamo) {
    return NextResponse.json({ results: [] });
  }

  try {
    // 1) 5분 캐시된 전체 종목 리스트 확보
    const stocks = await ensureStockUniverse();

    const lower = keyword.toLowerCase();

    // 2) 코드/이름에 검색어가 포함된 종목 필터링
    const filtered = stocks.filter((item) => {
      const code = item.code?.toLowerCase() ?? "";
      const name = item.name?.toLowerCase() ?? "";
      return code.includes(lower) || name.includes(lower);
    });

    // 3) 최대 MAX_RESULTS 개까지만 반환
    return NextResponse.json({
      results: filtered.slice(0, MAX_RESULTS),
    });
  } catch (error) {
    console.error("[/api/stocks/search] Failed to fetch Kiwoom stocks", error);

    const message =
      error instanceof Error ? error.message : "Unknown Kiwoom search error";

    return NextResponse.json({
      results: [],
      error: "Kiwoom search failed",
      message,
    });
  }
}
