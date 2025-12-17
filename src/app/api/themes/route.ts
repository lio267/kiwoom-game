import { NextResponse } from "next/server";
import { THEMES, MY_THEME_ID } from "@/data/themes";
import { fetchIndustryList } from "@/lib/api/quote";

/** MY 테마 (항상 포함) */
const MY_THEME = {
  id: MY_THEME_ID,
  name: "MY",
  stocks: [],
};

// 테마 목록 캐시 (10분)
const THEME_LIST_TTL_MS = 10 * 60_000;
let themeListCache: { data: typeof THEMES; expiresAt: number } | null = null;
let themeListInflight: Promise<typeof THEMES> | null = null;

export async function GET() {
  const now = Date.now();

  // 캐시 히트
  if (themeListCache && themeListCache.expiresAt > now) {
    return NextResponse.json(themeListCache.data, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  // 이미 요청 중이면 대기
  if (themeListInflight) {
    try {
      const data = await themeListInflight;
      return NextResponse.json(data, {
        headers: { "Cache-Control": "no-store" },
      });
    } catch {
      return NextResponse.json(THEMES, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  // 새 요청
  themeListInflight = (async () => {
    try {
      const industries = await fetchIndustryList();
      const themes = industries.map((industry) => ({
        id: industry.id,
        name: industry.name,
        stocks: [],
      }));
      const result = [MY_THEME, ...themes] as typeof THEMES;
      themeListCache = { data: result, expiresAt: Date.now() + THEME_LIST_TTL_MS };
      return result;
    } catch (error) {
      console.warn("[themes] API failed, using static fallback:", error);
      // 429 에러 시에도 static fallback 캐시
      themeListCache = { data: THEMES, expiresAt: Date.now() + THEME_LIST_TTL_MS };
      return THEMES;
    }
  })().finally(() => {
    themeListInflight = null;
  });

  try {
    const data = await themeListInflight;
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(THEMES, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
