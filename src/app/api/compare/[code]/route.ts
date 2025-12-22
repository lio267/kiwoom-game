import { NextResponse } from "next/server";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

import {
  fetchCompareStocksData,
  resolvePeriod,
} from "@/app/api/compare/service";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const params = await context.params;
  const code = params.code;
  if (!code) {
    return NextResponse.json(
      { error: "Stock code is required" },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const period = resolvePeriod(searchParams.get("period"));

  const [stock] = await fetchCompareStocksData([code], period);

  if (!stock) {
    return NextResponse.json(
      { data: null, error: "Failed to load stock data" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { data: stock },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
