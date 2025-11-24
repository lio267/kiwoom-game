import { NextResponse } from "next/server";
import { THEMES } from "@/data/themes";
import { fetchIndustryStocks } from "@/lib/kiwoom-rest";

export async function GET(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const themeId = params.id;
  
  console.log(`[Theme API] Fetching theme: ${themeId}`);

  try {
    // Try to fetch stocks from Kiwoom API
    console.log(`[Theme API] Trying Kiwoom API for theme: ${themeId}`);
    const stocks = await fetchIndustryStocks(themeId);
    
    // Find theme name from static data or use ID
    const staticTheme = THEMES.find((t) => t.id === themeId);
    const themeName = staticTheme?.name || themeId;
    
    console.log(`[Theme API] Kiwoom API success for ${themeId}, ${stocks.length} stocks`);
    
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
    console.warn(`[Theme API] Kiwoom API failed for ${themeId}, using fallback:`, error);
    const theme = THEMES.find((t) => t.id === themeId);

    if (!theme) {
      console.error(`[Theme API] Theme ${themeId} not found in static data either`);
      return NextResponse.json({ error: "Theme not found" }, { status: 404 });
    }

    console.log(`[Theme API] Returning static data for ${themeId}: ${theme.stocks.length} stocks`);
    return NextResponse.json(theme, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
