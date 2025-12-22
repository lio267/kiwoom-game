import { NextResponse } from "next/server";
import { ensureServerKiwoomTokenSnapshot } from "@/lib/kiwoom/token/server-token";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";

async function handleTokenRequest() {
  try {
    const snapshot = await ensureServerKiwoomTokenSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to issue Kiwoom token";
    console.error("[api/kiwoom/token] Failed to issue token:", message);
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function GET() {
  return handleTokenRequest();
}

export async function POST() {
  return handleTokenRequest();
}
