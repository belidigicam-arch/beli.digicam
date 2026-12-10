import { NextResponse } from "next/server";
import { getBrands } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const brands = await getBrands();
    return NextResponse.json({ brands });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat daftar brand";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
