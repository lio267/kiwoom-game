import { NextResponse } from "next/server";
import { THEMES, MY_THEME_ID } from "@/data/themes";
import { fetchIndustryStocks } from "@/lib/api/quote";

// 테마별 종목 캐시 (10분)
const THEME_STOCKS_TTL_MS = 10 * 60_000;
const themeStocksCache = new Map<string, { data: string[]; expiresAt: number }>();
const themeStocksInflight = new Map<string, Promise<string[]>>();

export async function GET(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const themeId = params.id;

  // MY 테마의 경우 빈 배열 반환 (종목은 클라이언트 localStorage에서 관리)
  if (themeId === MY_THEME_ID) {
    return NextResponse.json(
      {
        id: MY_THEME_ID,
        name: "MY",
        stocks: [],
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const staticTheme = THEMES.find((t) => t.id === themeId);
  const themeName = staticTheme?.name || themeId;
  const now = Date.now();

  // 캐시 히트
  const cached = themeStocksCache.get(themeId);
  if (cached && cached.expiresAt > now) {
    return NextResponse.json(
      { id: themeId, name: themeName, stocks: cached.data },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  // 이미 요청 중이면 대기
  const inflight = themeStocksInflight.get(themeId);
  if (inflight) {
    try {
      const stocks = await inflight;
      return NextResponse.json(
        { id: themeId, name: themeName, stocks },
        { headers: { "Cache-Control": "no-store" } }
      );
    } catch {
      const fallback = staticTheme?.stocks || [];
      return NextResponse.json(
        { id: themeId, name: themeName, stocks: fallback },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  // 새 요청
  const fetchPromise = (async () => {
    try {
      const stocks = await fetchIndustryStocks(themeId);
      themeStocksCache.set(themeId, { data: stocks, expiresAt: Date.now() + THEME_STOCKS_TTL_MS });
      return stocks;
    } catch (error) {
      console.warn(`[themes/${themeId}] API failed, using static fallback:`, error);
      const fallback = staticTheme?.stocks || [];
      // 429 에러 시에도 static fallback 캐시
      themeStocksCache.set(themeId, { data: fallback, expiresAt: Date.now() + THEME_STOCKS_TTL_MS });
      return fallback;
    }
  })().finally(() => {
    themeStocksInflight.delete(themeId);
  });

  themeStocksInflight.set(themeId, fetchPromise);

  try {
    const stocks = await fetchPromise;
    return NextResponse.json(
      { id: themeId, name: themeName, stocks },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    const fallback = staticTheme?.stocks || [];
    return NextResponse.json(
      { id: themeId, name: themeName, stocks: fallback },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
