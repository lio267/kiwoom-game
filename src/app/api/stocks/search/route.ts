// src/app/api/stocks/search/route.ts

import { NextRequest, NextResponse } from "next/server";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";

const MAX_RESULTS = 20;

// 한글-영문 종목명 매핑 (자주 검색되는 종목들)
const KOREAN_TO_ENGLISH_MAP: Record<string, string[]> = {
  "네이버": ["NAVER", "035420"],
  "카카오": ["KAKAO", "035720"],
  "삼성전자": ["SAMSUNG", "005930"],
  "엘지": ["LG"],
  "현대": ["HYUNDAI"],
  "기아": ["KIA"],
  "포스코": ["POSCO"],
  "에스케이": ["SK"],
  "sk": ["에스케이"],
  "lg": ["엘지"],
};

/**
 * Normalize search keyword to handle Korean-English variations
 */
function normalizeKeyword(keyword: string): string[] {
  const lower = keyword.toLowerCase();
  const keywords = [lower];
  
  // Check if keyword matches any Korean name
  for (const [korean, englishVariants] of Object.entries(KOREAN_TO_ENGLISH_MAP)) {
    if (korean.toLowerCase().includes(lower)) {
      keywords.push(...englishVariants.map(v => v.toLowerCase()));
    }
    // Check if keyword matches any English variant
    for (const variant of englishVariants) {
      if (variant.toLowerCase().includes(lower)) {
        keywords.push(korean.toLowerCase());
      }
    }
  }
  
  return [...new Set(keywords)]; // Remove duplicates
}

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

    // 2) Normalize keyword to handle Korean-English variations
    const searchKeywords = normalizeKeyword(keyword);

    // 3) 코드/이름에 검색어가 포함된 종목 필터링
    const filtered = stocks.filter((item) => {
      const code = item.code?.toLowerCase() ?? "";
      const name = item.name?.toLowerCase() ?? "";
      
      return searchKeywords.some(kw => 
        code.includes(kw) || name.includes(kw)
      );
    });

    // 4) 최대 MAX_RESULTS 개까지만 반환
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
