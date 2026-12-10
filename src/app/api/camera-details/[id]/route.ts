import { NextRequest, NextResponse } from "next/server";
import { getCameraDetail } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const detail = await getCameraDetail(decodeURIComponent(id));
    if (!detail) {
      return NextResponse.json(
        { error: "Kamera tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json(detail);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat detail kamera";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
