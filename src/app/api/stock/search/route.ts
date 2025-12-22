import { NextResponse } from "next/server";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { searchStocks } from "@/lib/search/stock-search";
import type { StockInfoItem } from "@/types";

const MAX_RESULTS = 10;
const DEFAULT_RECOMMENDATIONS = 20;

const normalizeKeyword = (keyword: string) => keyword.trim().toLowerCase();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keywordRaw = searchParams.get("q") ?? "";
  const keyword = normalizeKeyword(keywordRaw);
  const stocks = await ensureStockUniverse();

  const results: StockInfoItem[] = keyword
    ? searchStocks(keyword, stocks)
    : stocks.slice(0, DEFAULT_RECOMMENDATIONS);

  return NextResponse.json({
    data: results.slice(0, MAX_RESULTS),
  });
}
