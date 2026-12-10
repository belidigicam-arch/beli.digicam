import { NextRequest, NextResponse } from "next/server";
import { deleteBrand, updateBrand } from "@/lib/data/catalog";
import {
  isValidIdentifier,
  requireAdmin,
  validateBrandInput,
} from "@/lib/security/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidIdentifier(id)) {
    return NextResponse.json(
      { error: "ID brand tidak valid." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = validateBrandInput(body, { partial: true });
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, fieldErrors: validated.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const brand = await updateBrand(id, validated.data);
    if (!brand) {
      return NextResponse.json(
        { error: "Brand tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ brand });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui brand.";
    const status = message.toLowerCase().includes("sudah ada") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidIdentifier(id)) {
    return NextResponse.json(
      { error: "ID brand tidak valid." },
      { status: 400 }
    );
  }

  try {
    const removed = await deleteBrand(id);
    if (!removed) {
      return NextResponse.json(
        { error: "Brand tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus brand.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
