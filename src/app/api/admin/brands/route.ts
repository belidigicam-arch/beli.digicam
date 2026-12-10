import { NextRequest, NextResponse } from "next/server";
import { createBrand } from "@/lib/data/catalog";
import { requireAdmin, validateBrandInput } from "@/lib/security/validation";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = validateBrandInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, fieldErrors: validated.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const brand = await createBrand(validated.data);
    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menambahkan brand.";
    const status = message.toLowerCase().includes("sudah ada") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
