import { NextResponse } from "next/server";
import { getMockStockInsights } from "@/lib/mock/stockInsights";

type RouteParams = {
  params: {
    code?: string;
  };
};

export async function GET(_request: Request, { params }: RouteParams) {
  const code = params.code ?? "";
  const payload = getMockStockInsights(code);

  if (!payload) {
    return NextResponse.json(
      { error: "No mock insights available" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: payload,
  });
}
