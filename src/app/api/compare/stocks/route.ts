"use server";

import { NextResponse } from "next/server";
import {
  ensureStockUniverse,
  type StockInfoItem,
} from "@/lib/kiwoom/api/stock-info";
import type { CompareStockItem } from "@/store/useCompareStore";

const MAX_RESULTS = 200;

const normalizeStock = (item: StockInfoItem): CompareStockItem => ({
  code: item.code,
  name: item.name,
  market: item.marketName ?? item.marketCode ?? "UNKNOWN",
});

export async function GET() {
  const universe = await ensureStockUniverse();
  const filtered = universe
    .filter((item) => Boolean(item.code && item.name))
    .slice(0, MAX_RESULTS)
    .map(normalizeStock);

  return NextResponse.json({ data: filtered });
}
