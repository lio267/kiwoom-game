import { NextResponse } from "next/server";
import type { CompareApiResponse } from "@/types";
import {
  fetchCompareStocksData,
  resolvePeriod,
} from "@/app/api/compare/service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const codesParam = searchParams.get("codes");
  const period = resolvePeriod(searchParams.get("period"));

  if (!codesParam) {
    return NextResponse.json(
      { error: "codes query parameter is required" },
      { status: 400 }
    );
  }

  const codes = Array.from(
    new Set(
      codesParam
        .split(",")
        .map((code) => code.trim())
        .filter(Boolean)
    )
  ).slice(0, 5);

  if (codes.length < 2) {
    return NextResponse.json(
      { error: "At least two codes are required" },
      { status: 400 }
    );
  }

  const data = await fetchCompareStocksData(codes, period);

  const payload: CompareApiResponse = {
    period,
    data,
  };

  return NextResponse.json(payload);
}
