import { NextResponse } from "next/server";
import {
  ensureStockUniverse,
  type StockInfoItem,
} from "@/lib/kiwoom/api/stock-info";

const MAX_RESULTS = 10;
const DEFAULT_RECOMMENDATIONS = 20;

const normalizeKeyword = (keyword: string) => keyword.trim().toLowerCase();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keywordRaw = searchParams.get("q") ?? "";
  const keyword = normalizeKeyword(keywordRaw);
  const stocks = await ensureStockUniverse();

  const results: StockInfoItem[] = keyword
    ? stocks.filter((item) => {
        const code = item.code?.toLowerCase() ?? "";
        const name = item.name?.toLowerCase() ?? "";
        return code.includes(keyword) || name.includes(keyword);
      })
    : stocks.slice(0, DEFAULT_RECOMMENDATIONS);

  return NextResponse.json({
    data: results.slice(0, MAX_RESULTS),
  });
}
