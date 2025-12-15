import { NextResponse } from "next/server";
import { getStockSnapshot } from "@/lib/api/quote";

// Node.js runtime 강제 (Edge runtime 사용 금지)
export const runtime = "nodejs";

// Rate Limit 에러 확인
function isRateLimitError(error: unknown): boolean {
  // axios 에러의 경우
  const status = (error as { response?: { status?: number } })?.response?.status;
  if (status === 429) {
    return true;
  }
  // KiwoomApiError의 경우
  const code = (error as { code?: unknown })?.code;
  if (typeof code === "string" || typeof code === "number") {
    return Number(code) === 429;
  }
  // 에러 메시지에 429 포함
  const message = (error as Error)?.message ?? "";
  if (message.includes("429") || message.toLowerCase().includes("rate limit")) {
    return true;
  }
  return false;
}

export async function GET(
  _request: Request,
  props: { params: Promise<{ code: string }> }
) {
  const params = await props.params;
  const code = params.code;

  if (!code) {
    return NextResponse.json({ error: "Stock code is required" }, { status: 400 });
  }

  try {
    const snapshot = await getStockSnapshot(code);

    // Convert to the format expected by ThemeStockTable
    return NextResponse.json({
      output: {
        stck_prpr: String(snapshot.currentPrice),
        prdy_vrss: String(snapshot.change),
        prdy_ctrt: String(snapshot.changeRate),
        acml_vol: String(snapshot.volume),
        stck_nm: snapshot.name, // Add stock name
      },
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(`[/api/stocks/${code}/basic] Failed:`, error);

    // Rate Limit 에러인 경우 429 상태 반환
    if (isRateLimitError(error)) {
      console.warn(`[/api/stocks/${code}/basic] Rate limited`);
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch stock data" },
      { status: 500 }
    );
  }
}
