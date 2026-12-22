"use client";

import { useState, useRef, DragEvent, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload, AlertCircle, X, ImageIcon } from "lucide-react";
import { AdminShell } from "./AdminShell";
import type {
  Brand,
  CameraModel,
  DefectNoteInput,
  GalleryItem,
  GalleryItemInput,
  ProductImages,
} from "@/types/catalog";

type ProductImageAngleKey = keyof ProductImages;

const PRODUCT_IMAGE_ANGLES: Array<{
  key: ProductImageAngleKey;
  label: string;
  subtitle: string;
}> = [
  {
    key: "front",
    label: "Depan",
    subtitle: "Utama / Thumbnail Katalog",
  },
  {
    key: "back",
    label: "Belakang",
    subtitle: "LCD & Tombol Navigasi",
  },
  {
    key: "top",
    label: "Top Plate",
    subtitle: "Shutter & Mode Dial",
  },
  {
    key: "bottom",
    label: "Bawah",
    subtitle: "Base Plate & Kompartemen Baterai",
  },
];

interface UploadedPhotoDraft {
  localId: string;
  filename: string;
  sizeBytes: number;
  progress: number;
  status: "uploading" | "done" | "error";
  error?: string;
  image_url: string;
  title: string;
  description: string;
  focal: string;
  aperture: string;
  shutter: string;
  iso: string;
  category_tag: string;
}

interface DefectNoteDraft {
  localId: string;
  id?: string;
  description: string;
  image_url: string;
  uploading?: boolean;
  uploadError?: string;
}

interface AdminModelFormClientProps {
  mode: "create" | "edit";
  brands: Brand[];
  allModels: CameraModel[];
  initialModel?: CameraModel;
  initialGallery?: GalleryItem[];
  userEmail?: string;
}

const VERCEL_SAFE_UPLOAD_BYTES = Math.floor(3.8 * 1024 * 1024);

function formatSizeMb(bytes: number): string {
  if (!bytes) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Compresses/resizes large images (> 3.8 MB) in the browser before uploading
 * so requests stay under Vercel's 4.5 MB serverless payload limit.
 */
async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= VERCEL_SAFE_UPLOAD_BYTES) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca gambar."));
      el.src = objectUrl;
    });

    const maxEdge = 2400;
    const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of [0.88, 0.76, 0.64]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (blob && (blob.size <= VERCEL_SAFE_UPLOAD_BYTES || quality === 0.64)) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return new File([blob], `${baseName}.jpg`, {
          type: "image/jpeg",
          lastModified: Date.now(),
        });
      }
    }

    return file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminModelFormClient({
  mode,
  brands,
  allModels,
  initialModel,
  initialGallery = [],
  userEmail,
}: AdminModelFormClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialModel?.name ?? "");
  const [brandId, setBrandId] = useState(
    initialModel?.brand_id ?? brands[0]?.id ?? ""
  );
  const [price, setPrice] = useState<string>(
    initialModel?.price !== undefined ? String(initialModel.price) : "0"
  );
  const [instagramUrl, setInstagramUrl] = useState(
    initialModel?.instagram_url ?? ""
  );
  const [isSoldOut, setIsSoldOut] = useState<boolean>(
    initialModel?.is_sold_out ?? false
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialModel?.is_featured ?? false
  );
  const [summary, setSummary] = useState(initialModel?.summary ?? "");
  const [sensor, setSensor] = useState(initialModel?.specs.sensor ?? "");
  const [processor, setProcessor] = useState(
    initialModel?.specs.processor ?? ""
  );
  const [lens, setLens] = useState(initialModel?.specs.lens ?? "");
  const [iso, setIso] = useState(initialModel?.specs.iso ?? "");
  const [screenStorage, setScreenStorage] = useState(
    initialModel?.specs.screen_storage ?? ""
  );
  const [year, setYear] = useState(initialModel?.specs.year ?? "");
  const [megapixels, setMegapixels] = useState(
    initialModel?.specs.megapixels ?? ""
  );
  const [highlightSpec, setHighlightSpec] = useState(
    initialModel?.specs.highlight_spec ?? ""
  );
  const isNew = initialModel?.is_new ?? false;

  const [productImages, setProductImages] = useState<ProductImages>(() => ({
    front: initialModel?.product_images?.front ?? "",
    back: initialModel?.product_images?.back ?? "",
    top: initialModel?.product_images?.top ?? "",
    bottom: initialModel?.product_images?.bottom ?? "",
    included: initialModel?.product_images?.included ?? "",
  }));

  const [angleUploadState, setAngleUploadState] = useState<
    Partial<Record<ProductImageAngleKey, { uploading?: boolean; error?: string }>>
  >({});

  const [includedItems, setIncludedItems] = useState<string[]>(
    initialModel?.included_items?.length
      ? initialModel.included_items
      : ["Unit Kamera", "Baterai Original", "Charger & Strap"]
  );

  const [defectNotes, setDefectNotes] = useState<DefectNoteDraft[]>(() =>
    (initialModel?.defect_notes ?? []).map((note, idx) => ({
      localId: note.id || `defect-${idx}`,
      id: note.id,
      description: note.description,
      image_url: note.image_url ?? "",
    }))
  );

  const [photos, setPhotos] = useState<UploadedPhotoDraft[]>(() =>
    initialGallery.map((g, idx) => ({
      localId: g.id || `existing-${idx}`,
      filename: `${(g.title || "FOTO").toUpperCase().replace(/\s+/g, "_")}.JPG`,
      sizeBytes: 0,
      progress: 100,
      status: "done",
      image_url: g.image_url,
      title: g.title,
      description: g.description,
      focal: g.exif?.focal || "35mm",
      aperture: g.exif?.aperture || "f/2.8",
      shutter: g.exif?.shutter || "1/250s",
      iso: g.exif?.iso || "80",
      category_tag: g.category_tag || "Sample",
    }))
  );

  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBrand = brands.find((b) => b.id === brandId);
  const breadcrumbText = `${selectedBrand?.name ?? "Brand"} / ${
    name.trim() || "Model Baru"
  }`;

  function handleAddChecklistItem() {
    setIncludedItems((prev) => [...prev, ""]);
  }

  function handleChangeChecklistItem(index: number, value: string) {
    setIncludedItems((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
  }

  function handleRemoveChecklistItem(index: number) {
    setIncludedItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleProductAngleUpload(
    angleKey: ProductImageAngleKey,
    file: File | null
  ) {
    if (!file) return;

    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.type)) {
      setAngleUploadState((prev) => ({
        ...prev,
        [angleKey]: {
          uploading: false,
          error: "Format foto harus JPG, PNG, atau WebP.",
        },
      }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setAngleUploadState((prev) => ({
        ...prev,
        [angleKey]: {
          uploading: false,
          error: "Ukuran file maksimal 10 MB.",
        },
      }));
      return;
    }

    setAngleUploadState((prev) => ({
      ...prev,
      [angleKey]: { uploading: true, error: undefined },
    }));

    try {
      const uploadFile = await prepareImageForUpload(file);
      const formData = new FormData();
      formData.append("file", uploadFile);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      const uploadedUrl =
        data?.url || data?.file?.url || data?.files?.[0]?.url || "";

      if (!res.ok || !uploadedUrl) {
        setAngleUploadState((prev) => ({
          ...prev,
          [angleKey]: {
            uploading: false,
            error:
              res.status === 413
                ? "Ukuran foto terlalu besar untuk server (maks. 4,5 MB)."
                : data?.error || "Gagal mengunggah foto sudut produk.",
          },
        }));
        return;
      }

      setProductImages((prev) => ({ ...prev, [angleKey]: uploadedUrl }));
      setAngleUploadState((prev) => ({
        ...prev,
        [angleKey]: { uploading: false, error: undefined },
      }));
    } catch {
      setAngleUploadState((prev) => ({
        ...prev,
        [angleKey]: {
          uploading: false,
          error: "Gangguan koneksi saat mengunggah foto.",
        },
      }));
    }
  }

  function handleClearProductAngle(angleKey: ProductImageAngleKey) {
    setProductImages((prev) => ({ ...prev, [angleKey]: "" }));
    setAngleUploadState((prev) => ({
      ...prev,
      [angleKey]: { uploading: false, error: undefined },
    }));
  }

  function handleAddDefectNote() {
    setDefectNotes((prev) => [
      ...prev,
      {
        localId: `defect-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
        description: "",
        image_url: "",
      },
    ]);
  }

  function handleUpdateDefectDescription(localId: string, description: string) {
    setDefectNotes((prev) =>
      prev.map((n) => (n.localId === localId ? { ...n, description } : n))
    );
  }

  function handleRemoveDefectNote(localId: string) {
    setDefectNotes((prev) => prev.filter((n) => n.localId !== localId));
  }

  function handleClearDefectImage(localId: string) {
    setDefectNotes((prev) =>
      prev.map((n) =>
        n.localId === localId ? { ...n, image_url: "", uploadError: undefined } : n
      )
    );
  }

  async function handleDefectImageUpload(localId: string, file: File | null) {
    if (!file) return;

    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.type)) {
      setDefectNotes((prev) =>
        prev.map((n) =>
          n.localId === localId
            ? { ...n, uploadError: "Format foto harus JPG, PNG, atau WebP." }
            : n
        )
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setDefectNotes((prev) =>
        prev.map((n) =>
          n.localId === localId
            ? { ...n, uploadError: "Ukuran file maksimal 10 MB." }
            : n
        )
      );
      return;
    }

    setDefectNotes((prev) =>
      prev.map((n) =>
        n.localId === localId
          ? { ...n, uploading: true, uploadError: undefined }
          : n
      )
    );

    try {
      const uploadFile = await prepareImageForUpload(file);
      const formData = new FormData();
      formData.append("file", uploadFile);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      const uploadedUrl =
        data?.url || data?.file?.url || data?.files?.[0]?.url || "";

      if (!res.ok || !uploadedUrl) {
        setDefectNotes((prev) =>
          prev.map((n) =>
            n.localId === localId
              ? {
                  ...n,
                  uploading: false,
                  uploadError:
                    res.status === 413
                      ? "Ukuran foto terlalu besar untuk server (maks. 4,5 MB)."
                      : data?.error || "Gagal mengunggah foto kondisi.",
                }
              : n
          )
        );
        return;
      }

      setDefectNotes((prev) =>
        prev.map((n) =>
          n.localId === localId
            ? { ...n, uploading: false, image_url: uploadedUrl }
            : n
        )
      );
    } catch {
      setDefectNotes((prev) =>
        prev.map((n) =>
          n.localId === localId
            ? {
                ...n,
                uploading: false,
                uploadError: "Gangguan koneksi saat mengunggah foto kondisi.",
              }
            : n
        )
      );
    }
  }

  async function uploadSingleFile(file: File, localId: string) {
    const uploadFile = await prepareImageForUpload(file);
    const formData = new FormData();
    formData.append("file", uploadFile);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.min(95, Math.round((event.loaded / event.total) * 100));
        setPhotos((prev) =>
          prev.map((p) => (p.localId === localId ? { ...p, progress: pct } : p))
        );
      }
    };

    xhr.onload = () => {
      if (xhr.status === 413) {
        setPhotos((prev) =>
          prev.map((p) =>
            p.localId === localId
              ? {
                  ...p,
                  status: "error",
                  error: "Ukuran foto terlalu besar untuk server (maks. 4,5 MB).",
                }
              : p
          )
        );
        return;
      }

      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          const uploadedUrl =
            data?.url || data?.file?.url || data?.files?.[0]?.url || "";
          if (!uploadedUrl) {
            setPhotos((prev) =>
              prev.map((p) =>
                p.localId === localId
                  ? { ...p, status: "error", error: "URL hasil unggahan kosong." }
                  : p
              )
            );
            return;
          }
          setPhotos((prev) =>
            prev.map((p) =>
              p.localId === localId
                ? {
                    ...p,
                    status: "done",
                    progress: 100,
                    image_url: uploadedUrl,
                  }
                : p
            )
          );
        } else {
          setPhotos((prev) =>
            prev.map((p) =>
              p.localId === localId
                ? {
                    ...p,
                    status: "error",
                    error: data?.error || "Gagal mengunggah foto.",
                  }
                : p
            )
          );
        }
      } catch {
        setPhotos((prev) =>
          prev.map((p) =>
            p.localId === localId
              ? { ...p, status: "error", error: "Respon unggahan tidak valid." }
              : p
          )
        );
      }
    };

    xhr.onerror = () => {
      setPhotos((prev) =>
        prev.map((p) =>
          p.localId === localId
            ? { ...p, status: "error", error: "Koneksi gagal saat mengunggah." }
            : p
        )
      );
    };

    xhr.send(formData);
  }

  function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    const maxBytes = 10 * 1024 * 1024;

    Array.from(fileList).forEach((file, index) => {
      const localId = `upload-${Date.now()}-${index}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const baseTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");

      if (!allowed.has(file.type)) {
        setPhotos((prev) => [
          ...prev,
          {
            localId,
            filename: file.name.toUpperCase(),
            sizeBytes: file.size,
            progress: 0,
            status: "error",
            error: "Format harus JPG, PNG, atau WebP.",
            image_url: "",
            title: baseTitle || "Sampel Foto",
            description: `Diambil dengan ${name || "kamera digital klasik"}`,
            focal: "35mm",
            aperture: "f/2.8",
            shutter: "1/250s",
            iso: "80",
            category_tag: "Outdoor",
          },
        ]);
        return;
      }

      if (file.size > maxBytes) {
        setPhotos((prev) => [
          ...prev,
          {
            localId,
            filename: file.name.toUpperCase(),
            sizeBytes: file.size,
            progress: 0,
            status: "error",
            error: "Ukuran file melebihi batas maksimal 10 MB.",
            image_url: "",
            title: baseTitle || "Sampel Foto",
            description: `Diambil dengan ${name || "kamera digital klasik"}`,
            focal: "35mm",
            aperture: "f/2.8",
            shutter: "1/250s",
            iso: "80",
            category_tag: "Outdoor",
          },
        ]);
        return;
      }

      setPhotos((prev) => [
        ...prev,
        {
          localId,
          filename: file.name.toUpperCase(),
          sizeBytes: file.size,
          progress: 25,
          status: "uploading",
          image_url: "",
          title: baseTitle || "Sampel Foto",
          description: `Diambil dengan ${name || "kamera digital klasik"}`,
          focal: "35mm",
          aperture: "f/2.8",
          shutter: "1/250s",
          iso: "80",
          category_tag: "Outdoor",
        },
      ]);

      uploadSingleFile(file, localId);
    });
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    processFiles(e.target.files);
    e.target.value = "";
  }

  function updatePhotoField(
    localId: string,
    field: keyof UploadedPhotoDraft,
    value: string
  ) {
    setPhotos((prev) =>
      prev.map((p) => (p.localId === localId ? { ...p, [field]: value } : p))
    );
  }

  function removePhoto(localId: string) {
    setPhotos((prev) => prev.filter((p) => p.localId !== localId));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !brandId || !sensor.trim() || !lens.trim()) {
      setError(
        "Nama model, brand, sensor, dan lensa wajib diisi sebelum menyimpan."
      );
      return;
    }

    const parsedPrice = Number(price || "0");
    if (
      !Number.isFinite(parsedPrice) ||
      !Number.isInteger(parsedPrice) ||
      parsedPrice < 0 ||
      parsedPrice > 500_000_000
    ) {
      setError("Harga harus berupa bilangan bulat antara Rp 0 hingga Rp 500.000.000.");
      return;
    }

    if (
      photos.some((p) => p.status === "uploading") ||
      defectNotes.some((n) => n.uploading) ||
      Object.values(angleUploadState).some((s) => s?.uploading)
    ) {
      setError("Tunggu hingga seluruh foto selesai diunggah.");
      return;
    }

    const cleanedProductImages: ProductImages = {};
    for (const angle of PRODUCT_IMAGE_ANGLES) {
      const val = productImages[angle.key]?.trim();
      if (val) {
        cleanedProductImages[angle.key] = val;
      }
    }
    const includedImg = productImages.included?.trim();
    if (includedImg) {
      cleanedProductImages.included = includedImg;
    }

    const invalidNote = defectNotes.find(
      (n) => n.image_url && !n.description.trim()
    );
    if (invalidNote) {
      setError("Setiap catatan minus yang memiliki foto wajib diisi deskripsinya.");
      return;
    }

    const cleanedItems = includedItems.map((i) => i.trim()).filter(Boolean);
    const cleanedDefects: DefectNoteInput[] = defectNotes
      .filter((n) => n.description.trim())
      .map((n) => ({
        id: n.id,
        description: n.description.trim(),
        image_url: n.image_url.trim() || undefined,
      }));

    const computedHighlight =
      highlightSpec.trim() ||
      [megapixels.trim(), sensor.trim(), year.trim()].filter(Boolean).join(" · ");

    const galleryPayload: GalleryItemInput[] = photos
      .filter((p) => p.status === "done" && p.image_url)
      .map((p) => ({
        image_url: p.image_url,
        title: p.title.trim() || "Sampel Foto",
        description: p.description.trim() || `Hasil foto ${name.trim()}`,
        exif: {
          focal: p.focal.trim() || "35mm",
          aperture: p.aperture.trim() || "f/2.8",
          shutter: p.shutter.trim() || "1/250s",
          iso: p.iso.trim() || "80",
        },
        category_tag: p.category_tag.trim() || "Sample",
      }));

    setSaving(true);
    try {
      const endpoint =
        mode === "edit" && initialModel
          ? `/api/admin/models/${initialModel.id}`
          : "/api/admin/models";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          brand_id: brandId,
          name: name.trim(),
          price: parsedPrice,
          instagram_url: instagramUrl.trim() || null,
          is_sold_out: isSoldOut,
          defect_notes: cleanedDefects,
          summary:
            summary.trim() ||
            `Kamera digital klasik ${name.trim()} dengan karakter warna khas era CCD.`,
          specs: {
            sensor: sensor.trim(),
            processor: processor.trim() || undefined,
            lens: lens.trim(),
            iso: iso.trim() || "80 - 1600",
            screen_storage: screenStorage.trim() || '2.5" LCD · SD / SDHC',
            year: year.trim() || "2007",
            megapixels: megapixels.trim() || undefined,
            highlight_spec: computedHighlight,
          },
          included_items: cleanedItems,
          is_new: isNew,
          is_featured: isFeatured,
          product_images: cleanedProductImages,
          gallery_items: galleryPayload,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Gagal menyimpan data model kamera.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi saat menyimpan model.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      brands={brands}
      models={allModels}
      userEmail={userEmail}
      activeModelId={initialModel?.id}
      variant="subpage"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Form Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
              {mode === "edit" && initialModel
                ? `Edit Model: ${initialModel.name}`
                : "Tambah Model Kamera Baru"}
            </h1>
            <p className="mt-1 font-mono text-[12px] text-[var(--charcoal)]">
              {breadcrumbText}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin"
              className="btn-ghost-light inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn-metal inline-flex h-10 items-center rounded-full px-6 text-[13px] font-semibold disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : mode === "edit"
                ? "Simpan Perubahan"
                : "Simpan Model"}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[12px] border border-[#B42318]/25 bg-[#FEF3F2] px-4 py-3 text-[13px] text-[var(--danger-light)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Informasi Dasar & Spesifikasi Teknis */}
        <section className="rounded-[16px] border border-white/80 bg-white/80 p-6 shadow-sm">
          <h2 className="text-[17px] font-semibold text-[var(--obsidian)]">
            Informasi Dasar &amp; Spesifikasi Teknis
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="model-name"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Nama Model Kamera
              </label>
              <input
                id="model-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Canon IXUS 70"
                required
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 text-[14px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="model-brand"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Folder Brand
              </label>
              <select
                id="model-brand"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                required
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 text-[14px] text-[#141414] focus:border-[#141414] focus:outline-none"
              >
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="model-price"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Harga (Rp)
              </label>
              <input
                id="model-price"
                type="number"
                min={0}
                max={500000000}
                step={10000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Contoh: 1850000"
                required
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="model-instagram"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Link Postingan Instagram (opsional)
              </label>
              <input
                id="model-instagram"
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://www.instagram.com/p/..."
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="model-summary"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Deskripsi Singkat Kamera
              </label>
              <textarea
                id="model-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Kamera saku klasik 2007 dengan bodi baja tahan karat dan karakter warna filmik..."
                className="mt-1.5 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 py-2.5 text-[14px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-sensor"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Sensor
              </label>
              <input
                id="spec-sensor"
                type="text"
                value={sensor}
                onChange={(e) => setSensor(e.target.value)}
                placeholder='7.1 MP 1/2.5" CCD'
                required
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-lens"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Lensa
              </label>
              <input
                id="spec-lens"
                type="text"
                value={lens}
                onChange={(e) => setLens(e.target.value)}
                placeholder="35-105mm (eq.) f/2.8-4.9"
                required
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-processor"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Prosesor
              </label>
              <input
                id="spec-processor"
                type="text"
                value={processor}
                onChange={(e) => setProcessor(e.target.value)}
                placeholder="DIGIC III"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-iso"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Rentang ISO
              </label>
              <input
                id="spec-iso"
                type="text"
                value={iso}
                onChange={(e) => setIso(e.target.value)}
                placeholder="80 - 1600"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-screen"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Layar &amp; Memori
              </label>
              <input
                id="spec-screen"
                type="text"
                value={screenStorage}
                onChange={(e) => setScreenStorage(e.target.value)}
                placeholder='2.5" LCD · SD / SDHC'
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-year"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Tahun Rilis
              </label>
              <input
                id="spec-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2007"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-mp"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Resolusi (opsional)
              </label>
              <input
                id="spec-mp"
                type="text"
                value={megapixels}
                onChange={(e) => setMegapixels(e.target.value)}
                placeholder="7.1 MP"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="spec-highlight"
                className="block text-[13px] font-medium text-[#141414]"
              >
                Ringkasan Spesifikasi Kartu
              </label>
              <input
                id="spec-highlight"
                type="text"
                value={highlightSpec}
                onChange={(e) => setHighlightSpec(e.target.value)}
                placeholder='7.1 MP · 1/2.5" CCD · 35-105MM · 2007'
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[#D8DCE3] bg-white px-3.5 font-mono text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[var(--danger-light)]">
                <input
                  type="checkbox"
                  checked={isSoldOut}
                  onChange={(e) => setIsSoldOut(e.target.checked)}
                  className="h-4 w-4 rounded border-[#151618]/25 accent-[var(--danger-light)]"
                />
                <span>Tandai unit sebagai Sold Out</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[var(--obsidian)]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-[#151618]/25 accent-[var(--obsidian)]"
                />
                <span>
                  Tampilkan sebagai Unit Pilihan di Landing Page (menggantikan
                  pilihan sebelumnya)
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Section 1B: Foto Produk Kamera (4 Sudut Tampilan) */}
        <section className="rounded-[16px] border border-white/80 bg-white/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--obsidian)]">
                Foto Produk Kamera (4 Sudut Tampilan)
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--charcoal)]">
                Unggah foto unit untuk setiap sudut tampilan. Foto{" "}
                <span className="font-medium text-[var(--obsidian)]">Depan</span>{" "}
                digunakan sebagai thumbnail utama di kartu katalog.
              </p>
            </div>
            <span className="font-mono text-[12px] text-[var(--charcoal)]">
              JPG / PNG / WebP · Maks. 10 MB
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCT_IMAGE_ANGLES.map((angle) => {
              const currentUrl = productImages[angle.key]?.trim() || "";
              const uploadStatus = angleUploadState[angle.key];
              const isUploading = Boolean(uploadStatus?.uploading);

              return (
                <div
                  key={angle.key}
                  className="flex flex-col justify-between rounded-[14px] border border-[#151618]/12 bg-white/75 p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-semibold text-[var(--obsidian)]">
                          {angle.label}
                        </p>
                        <p className="text-[11px] text-[var(--charcoal)]">
                          {angle.subtitle}
                        </p>
                      </div>
                      {currentUrl && (
                        <span
                          className="mt-1 h-[6px] w-[6px] shrink-0 rounded-full bg-[var(--success-light)]"
                          title="Foto terpasang"
                        />
                      )}
                    </div>

                    <div className="relative mt-3 aspect-[4/5] overflow-hidden rounded-[10px] border border-[#151618]/10 bg-gradient-to-b from-[#F2F4F5] to-[#DCE0E3]">
                      {currentUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={currentUrl}
                            alt={`Foto produk ${angle.label}`}
                            className="h-full w-full object-cover"
                          />
                        </>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-1.5 px-2 text-center text-[var(--charcoal)]">
                          <ImageIcon className="h-4 w-4" strokeWidth={1.6} />
                          <span className="font-mono text-[10px] uppercase tracking-[0.04em]">
                            {isUploading ? "MENGUNGGAH..." : "BELUM ADA FOTO"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <label className="btn-ghost-light inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>
                          {isUploading
                            ? "Mengunggah..."
                            : currentUrl
                            ? "Ganti Foto"
                            : "Unggah Foto"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isUploading}
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            handleProductAngleUpload(angle.key, f);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {currentUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearProductAngle(angle.key)}
                          aria-label={`Hapus foto ${angle.label}`}
                          className="inline-flex h-9 items-center justify-center rounded-full border border-[#B42318]/25 bg-white px-3 text-[12px] font-medium text-[var(--danger-light)] transition-colors hover:bg-[#FEF3F2]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>

                    {uploadStatus?.error && (
                      <p className="text-[11px] font-medium text-[var(--danger-light)]">
                        {uploadStatus.error}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Daftar Kelengkapan Unit */}
        <section className="rounded-[16px] border border-white/80 bg-white/80 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold text-[var(--obsidian)]">
              Daftar Kelengkapan Unit
            </h2>
            <button
              type="button"
              onClick={handleAddChecklistItem}
              className="btn-ghost-light inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Item</span>
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {includedItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={item}
                  onChange={(e) =>
                    handleChangeChecklistItem(idx, e.target.value)
                  }
                  placeholder="Contoh: Baterai Original Canon NB-4L"
                  aria-label={`Kelengkapan item ${idx + 1}`}
                  className="h-10 flex-1 rounded-[12px] border border-[#151618]/15 bg-white px-3.5 text-[14px] text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveChecklistItem(idx)}
                  aria-label={`Hapus kelengkapan ${idx + 1}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--danger-light)] transition-colors hover:bg-[#FEF3F2]"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            ))}
          </div>

          {/* Foto Kelengkapan (1 frame, opsional) */}
          {(() => {
            const includedUrl = productImages.included?.trim() || "";
            const uploadStatus = angleUploadState.included;
            const isUploading = Boolean(uploadStatus?.uploading);
            return (
              <div className="mt-5 border-t border-[#151618]/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[var(--obsidian)]">
                      Foto Kelengkapan (Opsional)
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[var(--charcoal)]">
                      Unggah 1 foto yang menampilkan seluruh kelengkapan unit.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--charcoal)]">
                    JPG / PNG / WebP · Maks. 10 MB
                  </span>
                </div>

                <div className="mt-3 max-w-[240px] rounded-[14px] border border-[#151618]/12 bg-white/75 p-3.5">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] border border-[#151618]/10 bg-gradient-to-b from-[#F2F4F5] to-[#DCE0E3]">
                    {includedUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={includedUrl}
                        alt="Foto kelengkapan unit"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1.5 px-2 text-center text-[var(--charcoal)]">
                        <ImageIcon className="h-4 w-4" strokeWidth={1.6} />
                        <span className="font-mono text-[10px] uppercase tracking-[0.04em]">
                          {isUploading ? "MENGUNGGAH..." : "BELUM ADA FOTO"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <label className="btn-ghost-light inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>
                          {isUploading
                            ? "Mengunggah..."
                            : includedUrl
                            ? "Ganti Foto"
                            : "Unggah Foto"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isUploading}
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              void handleProductAngleUpload("included", f);
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {includedUrl && (
                        <button
                          type="button"
                          onClick={() => handleClearProductAngle("included")}
                          aria-label="Hapus foto kelengkapan"
                          className="inline-flex h-9 items-center justify-center rounded-full border border-[#B42318]/25 bg-white px-3 text-[12px] font-medium text-[var(--danger-light)] transition-colors hover:bg-[#FEF3F2]"
                        >
                          Hapus
                        </button>
                      )}
                    </div>

                    {uploadStatus?.error && (
                      <p className="text-[11px] font-medium text-[var(--danger-light)]">
                        {uploadStatus.error}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* Section 3: Catatan Kekurangan / Minus (Opsional) */}
        <section className="rounded-[16px] border border-white/80 bg-white/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--obsidian)]">
                Catatan Kekurangan / Minus (Opsional)
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--charcoal)]">
                Tambahkan foto bukti dan deskripsi minus bodi/layar bila ada
                (maksimal 10 catatan).
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddDefectNote}
              disabled={defectNotes.length >= 10}
              className="btn-ghost-light inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Catatan Minus</span>
            </button>
          </div>

          {defectNotes.length === 0 ? (
            <p className="mt-4 rounded-[12px] border border-dashed border-[#151618]/20 bg-white/60 px-4 py-5 text-center text-[13px] text-[var(--charcoal)]">
              Belum ada catatan minus. Halaman publik akan menampilkan kondisi
              unit mulus.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {defectNotes.map((note, idx) => (
                <div
                  key={note.localId}
                  className="flex flex-col gap-4 rounded-[14px] border border-[#151618]/12 bg-white/75 p-4 sm:flex-row sm:items-start"
                >
                  {/* Thumbnail + Upload Trigger */}
                  <div className="w-full shrink-0 sm:w-[168px]">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] border border-[#151618]/12 bg-[#E4E7EA]">
                      {note.image_url ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={note.image_url}
                            alt={`Foto minus ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleClearDefectImage(note.localId)}
                            aria-label="Hapus foto catatan minus"
                            className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#151618]/15 bg-white/95 text-[var(--obsidian)] shadow-sm hover:text-[var(--danger-light)]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center text-[var(--charcoal)]">
                          <ImageIcon className="h-4 w-4" strokeWidth={1.6} />
                          <span className="font-mono text-[10px]">
                            {note.uploading ? "MENGUNGGAH..." : "TANPA FOTO"}
                          </span>
                        </div>
                      )}
                    </div>

                    <label className="btn-ghost-light mt-2 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium">
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>
                        {note.uploading
                          ? "Mengunggah..."
                          : note.image_url
                          ? "Ganti Foto"
                          : "Unggah Foto"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0] ?? null;
                          handleDefectImageUpload(note.localId, f);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    {note.uploadError && (
                      <p className="mt-1.5 text-[11px] font-medium text-[var(--danger-light)]">
                        {note.uploadError}
                      </p>
                    )}
                  </div>

                  {/* Description + Remove Note */}
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`defect-desc-${note.localId}`}
                        className="font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--charcoal)]"
                      >
                        Catatan Minus #{idx + 1}
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveDefectNote(note.localId)}
                        aria-label={`Hapus catatan minus ${idx + 1}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--danger-light)] transition-colors hover:bg-[#FEF3F2]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>

                    <textarea
                      id={`defect-desc-${note.localId}`}
                      rows={3}
                      maxLength={500}
                      value={note.description}
                      onChange={(e) =>
                        handleUpdateDefectDescription(
                          note.localId,
                          e.target.value
                        )
                      }
                      placeholder="Contoh: Goresan halus di sudut kanan atas bodi metal (tidak memengaruhi fungsi kamera)."
                      className="w-full rounded-[12px] border border-[#151618]/15 bg-white px-3.5 py-2.5 text-[14px] text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 4: Galeri Hasil Foto Kamera (Multi-Image Drag-Drop Uploader) */}
        <section className="rounded-[16px] border border-white/80 bg-white/80 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[17px] font-semibold text-[var(--obsidian)]">
              Galeri Hasil Foto Kamera
            </h2>
            <span className="font-mono text-[12px] text-[var(--charcoal)]">
              Maks. 10 MB per foto
            </span>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-[14px] border border-dashed px-6 py-10 text-center transition-colors ${
              isDragging
                ? "border-[var(--obsidian)] bg-white"
                : "border-[#151618]/25 bg-white/60 hover:border-[var(--obsidian)] hover:bg-white/85"
            }`}
          >
            <Upload
              className="h-5 w-5 text-[var(--obsidian)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <p className="mt-2.5 text-[14px] font-semibold text-[var(--obsidian)]">
              Seret banyak foto ke sini atau klik untuk memilih file
            </p>
            <p className="mt-1 text-[12px] text-[var(--charcoal)]">
              Format JPG, PNG, WebP · Maks. 10 MB per foto
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileInput}
              className="hidden"
            />
          </div>

          {/* Uploaded Thumbnails & Metadata Grid */}
          {photos.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <div
                  key={photo.localId}
                  className="relative flex flex-col rounded-[14px] border border-[#D8DCE3] bg-white p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.localId)}
                    aria-label={`Hapus foto ${photo.filename}`}
                    className="absolute right-5 top-5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#D8DCE3] bg-white/95 text-[#141414] shadow-sm hover:bg-[#FEF3F2] hover:text-[#B42318]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-[#ECEEF2]">
                    {photo.image_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={photo.image_url}
                        alt={photo.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-[11px] text-[#55585D]">
                        {photo.status === "uploading"
                          ? "MEMPROSES..."
                          : "PRATINJAU"}
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <p className="truncate font-mono text-[12px] font-medium text-[#141414]">
                      {photo.filename}
                    </p>

                    {photo.status === "uploading" && (
                      <div className="mt-2">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEF2]">
                          <div
                            className="h-full bg-[#141414] transition-all duration-200"
                            style={{ width: `${photo.progress}%` }}
                          />
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-[#55585D]">
                          MENGUNGGAH {photo.progress}% ·{" "}
                          {formatSizeMb(photo.sizeBytes)}
                        </p>
                      </div>
                    )}

                    {photo.status === "done" && (
                      <p className="mt-1 font-mono text-[11px] font-medium text-[#1F7A4D]">
                        100% TERUNGGAH
                      </p>
                    )}

                    {photo.status === "error" && (
                      <p className="mt-1 text-[12px] font-medium text-[#B42318]">
                        {photo.error}
                      </p>
                    )}

                    {/* Metadata inputs */}
                    <div className="mt-3 space-y-2 border-t border-[#ECEEF2] pt-3">
                      <input
                        type="text"
                        value={photo.title}
                        onChange={(e) =>
                          updatePhotoField(photo.localId, "title", e.target.value)
                        }
                        placeholder="Judul foto"
                        aria-label="Judul foto"
                        className="h-9 w-full rounded-[10px] border border-[#D8DCE3] px-3 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={photo.description}
                        onChange={(e) =>
                          updatePhotoField(
                            photo.localId,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="Deskripsi singkat foto"
                        aria-label="Deskripsi foto"
                        className="h-9 w-full rounded-[10px] border border-[#D8DCE3] px-3 text-[12px] text-[#55585D] focus:border-[#141414] focus:outline-none"
                      />
                      <div className="grid grid-cols-4 gap-1.5">
                        <input
                          type="text"
                          value={photo.focal}
                          onChange={(e) =>
                            updatePhotoField(
                              photo.localId,
                              "focal",
                              e.target.value
                            )
                          }
                          placeholder="35mm"
                          aria-label="Focal length"
                          className="h-8 rounded-[8px] border border-[#D8DCE3] px-2 font-mono text-[11px] text-[#141414] focus:border-[#141414] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={photo.aperture}
                          onChange={(e) =>
                            updatePhotoField(
                              photo.localId,
                              "aperture",
                              e.target.value
                            )
                          }
                          placeholder="f/2.8"
                          aria-label="Aperture"
                          className="h-8 rounded-[8px] border border-[#D8DCE3] px-2 font-mono text-[11px] text-[#141414] focus:border-[#141414] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={photo.shutter}
                          onChange={(e) =>
                            updatePhotoField(
                              photo.localId,
                              "shutter",
                              e.target.value
                            )
                          }
                          placeholder="1/250s"
                          aria-label="Shutter speed"
                          className="h-8 rounded-[8px] border border-[#D8DCE3] px-2 font-mono text-[11px] text-[#141414] focus:border-[#141414] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={photo.iso}
                          onChange={(e) =>
                            updatePhotoField(photo.localId, "iso", e.target.value)
                          }
                          placeholder="80"
                          aria-label="ISO"
                          className="h-8 rounded-[8px] border border-[#D8DCE3] px-2 font-mono text-[11px] text-[#141414] focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </form>
    </AdminShell>
  );
}
