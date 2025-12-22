import { NextResponse } from "next/server";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

export async function GET() {
  try {
    const stocks = await ensureStockUniverse();
    return NextResponse.json({ results: stocks });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load stock universe";
    console.error("[/api/stocks/list] Failed to load Kiwoom stocks", error);
    return NextResponse.json(
      { results: [], message, error: "Stock universe fetch failed" },
      { status: 500 }
    );
  }
}
