import { NextResponse } from "next/server";
import { THEMES, MY_THEME_ID } from "@/data/themes";
import { fetchIndustryList } from "@/lib/api/quote";

/** MY 테마 (항상 포함) */
const MY_THEME = {
  id: MY_THEME_ID,
  name: "MY",
  stocks: [],
};

export async function GET() {
  try {
    // Try to fetch from Kiwoom API
    const industries = await fetchIndustryList();

    // Convert to theme format
    const themes = industries.map((industry) => ({
      id: industry.id,
      name: industry.name,
      stocks: [], // Will be fetched separately when theme is selected
    }));

    // MY 테마를 첫 번째로 추가
    return NextResponse.json([MY_THEME, ...themes], {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    // Fallback to static data (이미 MY 테마 포함)
    console.warn("Using static theme data as fallback:", error);
    return NextResponse.json(THEMES, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
