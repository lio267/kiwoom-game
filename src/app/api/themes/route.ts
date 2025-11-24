import { NextResponse } from "next/server";
import { THEMES } from "@/data/themes";
import { fetchIndustryList } from "@/lib/kiwoom-rest";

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
    
    return NextResponse.json(themes, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    // Fallback to static data
    console.warn("Using static theme data as fallback:", error);
    return NextResponse.json(THEMES, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
