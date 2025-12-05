import { NextResponse } from "next/server";
import { ensureServerKiwoomTokenSnapshot } from "@/lib/kiwoom/token/server-token";

async function handleTokenRequest() {
  try {
    const snapshot = await ensureServerKiwoomTokenSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to issue Kiwoom token";
    console.error("[api/kiwoom/token] Failed to issue token", message, error);
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function GET() {
  return handleTokenRequest();
}

export async function POST() {
  return handleTokenRequest();
}
