import { NextResponse } from "next/server";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import type { StockInfoItem } from "@/types";
import type { CompareStockItem } from "@/store/useCompareStore";
import { THEMES } from "@/data/themes";

const MAX_RESULTS = 200;

const normalizeStock = (item: StockInfoItem): CompareStockItem => ({
  code: item.code,
  name: item.name,
  market: item.marketName ?? item.marketCode ?? "UNKNOWN",
});

export async function GET() {
  const universe = await ensureStockUniverse();
  const valid = universe
    .filter((item) => Boolean(item.code && item.name))
    .map(normalizeStock);

  const themeCodes = new Set<string>();
  THEMES.forEach((theme) => {
    theme.stocks.forEach((code) => themeCodes.add(code));
  });

  const prioritized: CompareStockItem[] = [];
  const seen = new Set<string>();

  for (const stock of valid) {
    if (!themeCodes.has(stock.code) || seen.has(stock.code)) {
      continue;
    }
    prioritized.push(stock);
    seen.add(stock.code);
    themeCodes.delete(stock.code);
  }

  for (const stock of valid) {
    if (prioritized.length >= MAX_RESULTS) {
      break;
    }
    if (seen.has(stock.code)) {
      continue;
    }
    prioritized.push(stock);
  }

  const data = prioritized.slice(0, MAX_RESULTS);

  return NextResponse.json({ data });
}
