import { NextRequest, NextResponse } from "next/server";
import { createModel } from "@/lib/data/catalog";
import { requireAdmin, validateModelInput } from "@/lib/security/validation";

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

  const validated = validateModelInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, fieldErrors: validated.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const model = await createModel(validated.data);
    return NextResponse.json({ model }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menambahkan model kamera.";
    const status = message.toLowerCase().includes("sudah ada") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
