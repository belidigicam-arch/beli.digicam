import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/data/catalog";
import { parsePriceFilterParams } from "@/lib/security/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q") ?? "";
    const { sort, min_price, max_price } = parsePriceFilterParams(searchParams);
    const result = await searchCatalog(q, {
      sort,
      min_price,
      max_price,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mencari kamera";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
