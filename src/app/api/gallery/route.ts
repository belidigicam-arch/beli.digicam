import { NextRequest, NextResponse } from "next/server";
import { getAllGalleryItems } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const brandSlug = searchParams.get("brand_slug")?.trim() || undefined;
    const modelId = searchParams.get("model_id")?.trim() || undefined;
    const categoryTag = searchParams.get("category_tag")?.trim() || undefined;

    const items = await getAllGalleryItems({
      brand_slug: brandSlug,
      model_id: modelId,
      category_tag: categoryTag,
    });

    return NextResponse.json({ items });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat galeri foto";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
