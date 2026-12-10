import { NextRequest, NextResponse } from "next/server";
import { deleteModel, updateModel } from "@/lib/data/catalog";
import {
  isValidIdentifier,
  requireAdmin,
  validateModelInput,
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
      { error: "ID model tidak valid." },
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

  const validated = validateModelInput(body, { partial: true });
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, fieldErrors: validated.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const model = await updateModel(id, validated.data);
    if (!model) {
      return NextResponse.json(
        { error: "Model kamera tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ model });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui model kamera.";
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
      { error: "ID model tidak valid." },
      { status: 400 }
    );
  }

  try {
    const removed = await deleteModel(id);
    if (!removed) {
      return NextResponse.json(
        { error: "Model kamera tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus model kamera.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
