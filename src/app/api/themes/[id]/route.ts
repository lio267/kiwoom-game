import { NextResponse } from "next/server";
import { THEMES, MY_THEME_ID } from "@/data/themes";
import { fetchIndustryStocks } from "@/lib/api/quote";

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

  try {
    const stocks = await fetchIndustryStocks(themeId);
    const staticTheme = THEMES.find((t) => t.id === themeId);
    const themeName = staticTheme?.name || themeId;

    return NextResponse.json(
      {
        id: themeId,
        name: themeName,
        stocks,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    // Fallback to static data
    const theme = THEMES.find((t) => t.id === themeId);

    if (!theme) {
      console.error(`[Theme API] Theme ${themeId} not found`, error);
      return NextResponse.json({ error: "Theme not found" }, { status: 404 });
    }

    return NextResponse.json(theme, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
