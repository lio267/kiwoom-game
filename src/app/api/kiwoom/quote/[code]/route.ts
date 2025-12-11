import { NextResponse } from "next/server";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import type { KiwoomSnapshotDTO } from "@/types";

type RouteContext = {
  params: Promise<{ code: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { code } = await context.params;

  if (!code || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { message: "Invalid stock code" },
      { status: 400 }
    );
  }

  try {
    const data = await kiwoomFetch<KiwoomSnapshotDTO>(
      TR.STOCK_SNAPSHOT,
      { stk_cd: code },
      { retryOnRateLimit: false }
    );

    if (!data?.stk_cd) {
      return NextResponse.json(
        { message: "No snapshot data" },
        { status: 404 }
      );
    }

    const toNumber = (value?: string | number): number => {
      if (typeof value === "number") return value;
      if (!value) return 0;
      const sanitized = String(value).replace(/[^\d.-]/g, "");
      const parsed = Number(sanitized);
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    const price = Math.abs(toNumber(data.cur_prc));
    const volume = Math.abs(toNumber(data.trde_qty));
    const change = toNumber(data.pred_pre);
    const changeRate = toNumber(data.flu_rt);
    const previousClose = Math.abs(toNumber(data.base_pric));

    return NextResponse.json({
      code: data.stk_cd,
      name: data.stk_nm,
      price,
      volume,
      change,
      changeRate,
      previousClose,
      time: new Date().toLocaleTimeString("ko-KR"),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch quote";
    console.error(`[api/kiwoom/quote/${code}]`, message, error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
