"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Trash2,
  Plus,
  Camera,
  AlertTriangle,
  AlertCircle,
  Star,
  X,
} from "lucide-react";
import { AdminShell } from "./AdminShell";
import { formatRupiah } from "./format";
import type { Brand, CameraModel } from "@/types/catalog";

interface AdminDashboardClientProps {
  brands: Brand[];
  initialModels: CameraModel[];
  totalGalleryCount: number;
  userEmail?: string;
}

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-[10px] bg-white/60" />
          <div className="h-4 w-80 animate-pulse rounded-[8px] bg-white/45" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-28 animate-pulse rounded-full bg-white/60" />
          <div className="h-10 w-32 animate-pulse rounded-full bg-white/60" />
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#151618]/10 rounded-[16px] border border-white/75 bg-white/75 md:grid-cols-3 md:divide-x md:divide-y-0">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-3 p-6">
            <div className="h-4 w-24 animate-pulse rounded bg-[#CED3D6]/70" />
            <div className="h-9 w-12 animate-pulse rounded bg-[#CED3D6]" />
            <div className="h-3.5 w-40 animate-pulse rounded bg-[#CED3D6]/70" />
          </div>
        ))}
      </div>

      <div className="rounded-[16px] border border-white/75 bg-white/75 p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-12 w-full animate-pulse rounded-[10px] bg-[#CED3D6]/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardClient({
  brands,
  initialModels,
  totalGalleryCount,
  userEmail,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [models, setModels] = useState<CameraModel[]>(initialModels);
  const [deleteTarget, setDeleteTarget] = useState<CameraModel | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [featuringId, setFeaturingId] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const brandNamesPreview = brands.map((b) => b.name).join(", ");

  async function handleToggleSoldOut(model: CameraModel) {
    setToggleError(null);
    setTogglingId(model.id);
    const nextSoldOut = !model.is_sold_out;

    try {
      const res = await fetch(`/api/admin/models/${model.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ is_sold_out: nextSoldOut }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToggleError(data?.error || "Gagal memperbarui status ketersediaan.");
        return;
      }

      setModels((prev) =>
        prev.map((m) =>
          m.id === model.id
            ? { ...m, is_sold_out: data?.model?.is_sold_out ?? nextSoldOut }
            : m
        )
      );
      router.refresh();
    } catch {
      setToggleError("Terjadi gangguan koneksi saat mengubah status Sold Out.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleToggleFeatured(model: CameraModel) {
    setToggleError(null);
    setFeaturingId(model.id);
    const nextFeatured = !model.is_featured;

    try {
      const res = await fetch(`/api/admin/models/${model.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ is_featured: nextFeatured }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToggleError(data?.error || "Gagal memperbarui Unit Pilihan.");
        return;
      }

      const resolvedFeatured =
        typeof data?.model?.is_featured === "boolean"
          ? data.model.is_featured
          : nextFeatured;

      setModels((prev) =>
        prev.map((m) => {
          if (m.id === model.id) {
            return { ...m, is_featured: resolvedFeatured };
          }
          return resolvedFeatured ? { ...m, is_featured: false } : m;
        })
      );
      router.refresh();
    } catch {
      setToggleError("Terjadi gangguan koneksi saat mengatur Unit Pilihan.");
    } finally {
      setFeaturingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/models/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(data?.error || "Gagal menghapus model kamera.");
        return;
      }
      setModels((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setDeleteError("Terjadi gangguan koneksi saat menghapus model.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell
      brands={brands}
      models={models}
      userEmail={userEmail}
      activeModelId={models[0]?.id}
      variant="dashboard"
    >
      {/* Page Title & Action Buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
            Dashboard Katalog
          </h1>
          <p className="mt-1 text-[14px] text-[var(--charcoal)]">
            Ringkasan kategori brand, harga unit, status ketersediaan, dan
            galeri hasil foto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/brands"
            className="btn-ghost-light inline-flex h-10 items-center justify-center rounded-full px-5 text-[13px] font-medium"
          >
            Kelola Brand
          </Link>
          <Link
            href="/admin/models/new"
            className="btn-metal inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-5 text-[13px] font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            <span>Tambah Model</span>
          </Link>
        </div>
      </div>

      {/* Unified 3-column Horizontal Instrument Metric Bar */}
      <section
        aria-label="Ringkasan statistik katalog"
        className="mt-6 grid grid-cols-1 divide-y divide-[#151618]/10 rounded-[16px] border border-white/75 bg-white/75 shadow-sm md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        <div className="p-5 sm:p-6">
          <p className="text-[13px] font-medium text-[var(--charcoal)]">
            Total Brand
          </p>
          <p className="mt-2 text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
            {brands.length}
          </p>
          <p className="mt-2 line-clamp-1 text-[12px] text-[var(--charcoal)]">
            {brandNamesPreview || "Belum ada brand"}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-[13px] font-medium text-[var(--charcoal)]">
            Model Terdaftar
          </p>
          <p className="mt-2 text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
            {models.length}
          </p>
          <p className="mt-2 text-[12px] font-medium text-[var(--success-light)]">
            Aktif di katalog publik
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-[13px] font-medium text-[var(--charcoal)]">
            Foto Galeri
          </p>
          <p className="mt-2 text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
            {totalGalleryCount}
          </p>
          <p className="mt-2 text-[12px] text-[var(--charcoal)]">
            Tersimpan di arsip galeri kamera
          </p>
        </div>
      </section>

      {toggleError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#B42318]/25 bg-[#FEF3F2] px-4 py-3 text-[13px] text-[var(--danger-light)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* Model Kamera Terbaru Table (NO backdrop-blur on table rows for readability) */}
      <section className="mt-6 overflow-hidden rounded-[16px] border border-white/80 bg-white/80 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#151618]/10 px-6 py-4">
          <h2 className="text-[16px] font-semibold text-[var(--obsidian)]">
            Model Kamera Terbaru
          </h2>
          <span className="font-mono text-[12px] text-[var(--charcoal)]">
            {models.length} model
          </span>
        </div>

        {models.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#151618]/15 bg-white">
              <Camera
                className="h-5 w-5 text-[var(--charcoal)]"
                strokeWidth={1.6}
              />
            </div>
            <h3 className="mt-3 text-[16px] font-semibold text-[var(--obsidian)]">
              Belum ada model kamera terdaftar
            </h3>
            <p className="mt-1 text-[13px] text-[var(--charcoal)]">
              Mulai tambahkan kamera digital klasik pertama ke katalog.
            </p>
            <Link
              href="/admin/models/new"
              className="btn-metal mt-4 inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Model</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#151618]/10 bg-[#ECEFF1] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--charcoal)]">
                  <th className="px-6 py-3">Model Kamera</th>
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Unit Pilihan</th>
                  <th className="px-4 py-3">Kelengkapan</th>
                  <th className="px-4 py-3">Galeri</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151618]/10 text-[14px]">
                {models.map((model) => {
                  const isToggling = togglingId === model.id;
                  const isFeaturing = featuringId === model.id;
                  const isSoldOut = Boolean(model.is_sold_out);
                  const isFeatured = Boolean(model.is_featured);
                  return (
                    <tr
                      key={model.id}
                      className="transition-colors hover:bg-white"
                    >
                      <td className="px-6 py-4 font-semibold text-[var(--obsidian)]">
                        <Link
                          href={`/admin/models/${model.id}/edit`}
                          className="hover:underline"
                        >
                          {model.name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-[var(--charcoal)]">
                        {model.brand_name || "—"}
                      </td>
                      <td className="px-4 py-4 font-mono text-[13px] font-medium text-[var(--obsidian)]">
                        {formatRupiah(model.price)}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => handleToggleSoldOut(model)}
                          title="Klik untuk ubah status ketersediaan"
                          className={`inline-flex h-7 items-center rounded-full border px-3 font-mono text-[11px] font-medium transition-colors disabled:opacity-60 ${
                            isSoldOut
                              ? "border-[#B42318]/25 bg-[#FEF3F2] text-[var(--danger-light)] hover:bg-[#FEE4E2]"
                              : "border-[#1F7A4D]/25 bg-[#EEF7F2] text-[var(--success-light)] hover:bg-[#E1F2E8]"
                          }`}
                        >
                          {isToggling
                            ? "Menyimpan..."
                            : isSoldOut
                            ? "Sold Out"
                            : "Tersedia"}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isFeaturing}
                          onClick={() => handleToggleFeatured(model)}
                          title={
                            isFeatured
                              ? "Klik untuk lepas dari Unit Pilihan"
                              : "Jadikan Unit Pilihan di Landing Page"
                          }
                          className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-medium transition-colors disabled:opacity-60 ${
                            isFeatured
                              ? "border-[var(--obsidian)] bg-[var(--obsidian)] text-[var(--highlight)] shadow-sm hover:bg-[var(--charcoal)]"
                              : "border-[#151618]/20 bg-white text-[var(--charcoal)] hover:border-[var(--obsidian)] hover:text-[var(--obsidian)]"
                          }`}
                        >
                          {isFeatured && (
                            <span
                              className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                              aria-hidden="true"
                            />
                          )}
                          <Star
                            className={`h-3 w-3 ${
                              isFeatured ? "fill-current" : ""
                            }`}
                            strokeWidth={1.8}
                          />
                          <span>
                            {isFeaturing
                              ? "Menyimpan..."
                              : isFeatured
                              ? "Pilihan"
                              : "Jadikan Pilihan"}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-4 font-mono text-[13px] text-[var(--obsidian)]">
                        {model.included_items?.length ?? 0} item
                      </td>
                      <td className="px-4 py-4 font-mono text-[13px] text-[var(--obsidian)]">
                        {model.gallery_count ?? 0} foto
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/models/${model.id}/edit`}
                            aria-label={`Edit ${model.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--obsidian)] transition-colors hover:bg-[#E3E6E8]"
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.6} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(model);
                            }}
                            aria-label={`Hapus ${model.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--danger-light)] transition-colors hover:bg-[#FEF3F2]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151618]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-model-title"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-[440px] rounded-[20px] border border-[#151618]/10 bg-[var(--highlight)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF3F2] text-[var(--danger-light)]">
                <AlertTriangle className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <button
                type="button"
                onClick={() => !deleting && setDeleteTarget(null)}
                aria-label="Tutup modal"
                className="rounded-full p-1.5 text-[var(--charcoal)] hover:bg-[#E3E6E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="delete-model-title"
              className="mt-4 text-[18px] font-semibold text-[var(--obsidian)]"
            >
              Hapus model &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--charcoal)]">
              Tindakan ini akan menghapus data model kamera, daftar kelengkapan
              unit, dan arsip foto galeri terkait secara permanen.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-[10px] border border-[#B42318]/25 bg-[#FEF3F2] px-3 py-2 text-[13px] text-[var(--danger-light)]">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="btn-ghost-light inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex h-10 items-center rounded-full bg-[var(--danger-light)] px-5 text-[13px] font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Hapus Model"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
