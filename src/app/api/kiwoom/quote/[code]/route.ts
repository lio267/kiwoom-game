import { NextResponse } from "next/server";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import { dedupeRequestWithCache } from "@/lib/cache/inflight";
import type { KiwoomSnapshotDTO } from "@/types";

// Node.js runtime 강제 (Edge runtime 사용 금지)
export const runtime = "nodejs";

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
    // 같은 종목 동시 요청 시 키움 API 1번만 호출 (3초 캐시)
    const data = await dedupeRequestWithCache(
      `quote:${code}`,
      () =>
        kiwoomFetch<KiwoomSnapshotDTO>(
          TR.STOCK_SNAPSHOT,
          { stk_cd: code },
          { retryOnRateLimit: false }
        ),
      3000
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

    /** 밸류에이션 지표용 파서 (null 반환 가능) */
    const toNullableNumber = (value?: string | number | null): number | null => {
      if (value === null || value === undefined) return null;
      if (typeof value === "number") return Number.isFinite(value) ? value : null;
      const trimmed = String(value).trim();
      if (!trimmed || trimmed === "-" || trimmed.toLowerCase() === "n/a") return null;
      const sanitized = trimmed.replace(/,/g, "");
      const parsed = parseFloat(sanitized);
      return Number.isNaN(parsed) ? null : parsed;
    };

    const price = Math.abs(toNumber(data.cur_prc));
    const volume = Math.abs(toNumber(data.trde_qty));
    const change = toNumber(data.pred_pre);
    const changeRate = toNumber(data.flu_rt);
    const previousClose = Math.abs(toNumber(data.base_pric));

    // 밸류에이션 지표 파싱 (ka10001)
    const per = toNullableNumber(data.per);
    const eps = toNullableNumber(data.eps);
    const pbr = toNullableNumber(data.pbr);
    const roe = toNullableNumber(data.roe);
    const bps = toNullableNumber(data.bps);
    const marketCap = Math.abs(toNumber(data.siga_totl));

    return NextResponse.json({
      code: data.stk_cd,
      name: data.stk_nm,
      price,
      volume,
      change,
      changeRate,
      previousClose,
      // 밸류에이션 지표 (null이 아닌 경우만 포함)
      ...(per !== null && { per }),
      ...(eps !== null && { eps }),
      ...(pbr !== null && { pbr }),
      ...(roe !== null && { roe }),
      ...(bps !== null && { bps }),
      ...(marketCap > 0 && { marketCap }),
      time: new Date().toLocaleTimeString("ko-KR"),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch quote";
    console.error(`[api/kiwoom/quote/${code}]`, message, error);
    return NextResponse.json({ message }, { status: 500 });
  }
}
