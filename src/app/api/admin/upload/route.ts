import { NextRequest, NextResponse } from "next/server";
import { getDemoStore } from "@/lib/data/demo-seed";
import {
  isSupabaseConfigured,
  requireAdmin,
  validateUploadFile,
} from "@/lib/security/validation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import type { UploadResult } from "@/types/catalog";

const MAX_FILES_PER_REQUEST = 10;

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Payload upload multipart tidak valid." },
      { status: 400 }
    );
  }

  const rawEntries = [
    ...formData.getAll("files"),
    ...formData.getAll("file"),
  ];
  const files = rawEntries.filter((entry): entry is File => entry instanceof File);

  if (files.length === 0) {
    return NextResponse.json(
      { error: "Minimal satu file gambar wajib dipilih." },
      { status: 400 }
    );
  }

  if (files.length > MAX_FILES_PER_REQUEST) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_FILES_PER_REQUEST} file per unggahan.` },
      { status: 400 }
    );
  }

  const results: UploadResult[] = [];
  const supabaseMode = isSupabaseConfigured();
  const supabaseClient = supabaseMode
    ? createServiceClient() ?? (await createClient())
    : null;

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const validated = validateUploadFile(
      { name: file.name, type: file.type, size: file.size },
      bytes
    );
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const { safeFilename, mimeType, size } = validated.data;

    if (supabaseMode && supabaseClient) {
      const storagePath = `models/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeFilename}`;
      const { error: uploadError } = await supabaseClient.storage
        .from("camera-gallery")
        .upload(storagePath, bytes, {
          contentType: mimeType,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Gagal mengunggah ${safeFilename}: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabaseClient.storage
        .from("camera-gallery")
        .getPublicUrl(storagePath);

      results.push({
        url: publicUrlData.publicUrl,
        filename: safeFilename,
        size,
        mime_type: mimeType,
        storage: "supabase",
      });
    } else {
      const base64 = Buffer.from(bytes).toString("base64");
      const dataUrl = `data:${mimeType};base64,${base64}`;
      const store = getDemoStore();
      store.uploads[safeFilename] = {
        url: dataUrl,
        filename: safeFilename,
        mime_type: mimeType,
        size,
      };
      results.push({
        url: dataUrl,
        filename: safeFilename,
        size,
        mime_type: mimeType,
        storage: "demo",
      });
    }
  }

  return NextResponse.json({
    files: results,
    urls: results.map((r) => r.url),
  });
}
