import { NextRequest, NextResponse } from "next/server";
import { getModels } from "@/lib/data/catalog";
import { parsePriceFilterParams } from "@/lib/security/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const brandId = searchParams.get("brand_id")?.trim() || undefined;
    const brandSlug = searchParams.get("brand_slug")?.trim() || undefined;
    const isNewParam = searchParams.get("is_new");

    const isNew =
      isNewParam === "true"
        ? true
        : isNewParam === "false"
          ? false
          : undefined;

    const { sort, min_price, max_price } = parsePriceFilterParams(searchParams);

    const models = await getModels({
      brand_id: brandId,
      brand_slug: brandSlug,
      is_new: isNew,
      sort,
      min_price,
      max_price,
    });

    return NextResponse.json({ models });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat daftar model";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
