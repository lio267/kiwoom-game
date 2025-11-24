import { NextResponse } from "next/server";
import { getStockSnapshot } from "@/lib/kiwoom-rest";

export async function GET(
  _request: Request,
  props: { params: Promise<{ code: string }> }
) {
  const params = await props.params;
  const code = params.code;

  if (!code) {
    return NextResponse.json({ error: "Stock code is required" }, { status: 400 });
  }

  try {
    const snapshot = await getStockSnapshot(code);
    
    // Convert to the format expected by ThemeStockTable
    return NextResponse.json({
      output: {
        stck_prpr: String(snapshot.currentPrice),
        prdy_vrss: String(snapshot.change),
        prdy_ctrt: String(snapshot.changeRate),
        acml_vol: String(snapshot.volume),
        stck_nm: snapshot.name, // Add stock name
      },
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(`Failed to fetch stock ${code}:`, error);
    return NextResponse.json(
      { error: "Failed to fetch stock data" },
      { status: 500 }
    );
  }
}
