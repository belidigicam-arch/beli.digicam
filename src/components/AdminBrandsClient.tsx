"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { AdminShell } from "./AdminShell";
import type { Brand, CameraModel } from "@/types/catalog";

interface AdminBrandsClientProps {
  initialBrands: Brand[];
  models: CameraModel[];
  userEmail?: string;
}

export function AdminBrandsClient({
  initialBrands,
  models,
  userEmail,
}: AdminBrandsClientProps) {
  const router = useRouter();
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function openCreateModal() {
    setEditingBrand(null);
    setName("");
    setSlug("");
    setDescription("");
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(brand: Brand) {
    setEditingBrand(brand);
    setName(brand.name);
    setSlug(brand.slug);
    setDescription(brand.description);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !description.trim()) {
      setFormError("Nama brand dan deskripsi wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const url = editingBrand
        ? `/api/admin/brands/${editingBrand.id}`
        : "/api/admin/brands";
      const method = editingBrand ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          description: description.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error || "Gagal menyimpan data brand.");
        return;
      }

      const savedBrand: Brand | undefined = data?.brand ?? data;
      if (savedBrand && savedBrand.id) {
        if (editingBrand) {
          setBrands((prev) =>
            prev.map((b) =>
              b.id === savedBrand.id ? { ...b, ...savedBrand } : b
            )
          );
        } else {
          setBrands((prev) => [...prev, savedBrand]);
        }
      }

      setModalOpen(false);
      router.refresh();
    } catch {
      setFormError("Terjadi gangguan koneksi saat menyimpan brand.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/brands/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data?.error || "Gagal menghapus brand.");
        return;
      }
      setBrands((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setDeleteError("Terjadi gangguan koneksi saat menghapus brand.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell
      brands={brands}
      models={models}
      userEmail={userEmail}
      variant="subpage"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)]">
            Kelola Brand
          </h1>
          <p className="mt-1 text-[14px] text-[var(--charcoal)]">
            Tambah, ubah deskripsi, atau atur kategori merek kamera di katalog.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-metal inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-5 text-[13px] font-semibold"
        >
          <Plus className="h-4 w-4" strokeWidth={1.8} />
          <span>Tambah Brand</span>
        </button>
      </div>

      {/* Brands Table (solid readable surface) */}
      <section className="mt-6 overflow-hidden rounded-[16px] border border-white/80 bg-white/80 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#151618]/10 px-6 py-4">
          <h2 className="text-[16px] font-semibold text-[var(--obsidian)]">
            Daftar Brand Katalog
          </h2>
          <span className="font-mono text-[12px] text-[var(--charcoal)]">
            {brands.length} brand
          </span>
        </div>

        {brands.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[15px] font-semibold text-[var(--obsidian)]">
              Belum ada brand terdaftar
            </p>
            <p className="mt-1 text-[13px] text-[var(--charcoal)]">
              Klik Tambah Brand untuk membuat folder merek pertama.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#151618]/10 bg-[#ECEFF1] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--charcoal)]">
                  <th className="px-6 py-3">Brand</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Deskripsi</th>
                  <th className="px-4 py-3">Jumlah Model</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#151618]/10 text-[14px]">
                {brands.map((brand) => {
                  const modelCount = models.filter(
                    (m) => m.brand_id === brand.id
                  ).length;
                  return (
                    <tr
                      key={brand.id}
                      className="transition-colors hover:bg-white"
                    >
                      <td className="px-6 py-4 font-semibold text-[var(--obsidian)]">
                        {brand.name}
                      </td>
                      <td className="px-4 py-4 font-mono text-[12px] text-[var(--charcoal)]">
                        /{brand.slug}
                      </td>
                      <td className="max-w-[380px] px-4 py-4 text-[13px] text-[var(--charcoal)]">
                        <p className="line-clamp-2">{brand.description}</p>
                      </td>
                      <td className="px-4 py-4 font-mono text-[13px] text-[var(--obsidian)]">
                        {modelCount} model
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(brand)}
                            aria-label={`Edit ${brand.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--obsidian)] transition-colors hover:bg-[#E3E6E8]"
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(brand);
                            }}
                            aria-label={`Hapus ${brand.name}`}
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

      {/* Tambah / Edit Brand Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151618]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="brand-modal-title"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="w-full max-w-[480px] rounded-[20px] border border-[#151618]/10 bg-[var(--highlight)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="brand-modal-title"
                className="text-[20px] font-semibold text-[var(--obsidian)]"
              >
                {editingBrand
                  ? `Edit Brand: ${editingBrand.name}`
                  : "Tambah Brand Baru"}
              </h3>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-full p-1.5 text-[var(--charcoal)] hover:bg-[#E3E6E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-[12px] border border-[#B42318]/25 bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] text-[var(--danger-light)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveBrand} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="brand-name"
                  className="block text-[13px] font-medium text-[var(--obsidian)]"
                >
                  Nama Brand
                </label>
                <input
                  id="brand-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Pentax"
                  required
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-[#151618]/15 bg-white px-3.5 text-[14px] text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brand-slug"
                  className="block text-[13px] font-medium text-[var(--obsidian)]"
                >
                  Slug URL (opsional)
                </label>
                <input
                  id="brand-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Otomatis dari nama brand (mis. pentax)"
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-[#151618]/15 bg-white px-3.5 font-mono text-[13px] text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="brand-desc"
                  className="block text-[13px] font-medium text-[var(--obsidian)]"
                >
                  Deskripsi Brand
                </label>
                <textarea
                  id="brand-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan karakter kamera dan seri ikonik dari merek ini..."
                  required
                  className="mt-1.5 w-full rounded-[12px] border border-[#151618]/15 bg-white px-3.5 py-2.5 text-[14px] text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="btn-ghost-light inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-metal inline-flex h-10 items-center rounded-full px-5 text-[13px] font-semibold disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingBrand
                    ? "Simpan Perubahan"
                    : "Tambah Brand"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Brand Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151618]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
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
                className="rounded-full p-1.5 text-[var(--charcoal)] hover:bg-[#E3E6E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-4 text-[18px] font-semibold text-[var(--obsidian)]">
              Hapus brand &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--charcoal)]">
              Pastikan tidak ada model yang masih bergantung atau semua model di
              bawah brand ini siap dihapus.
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
                className="btn-ghost-light inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex h-10 items-center rounded-full bg-[var(--danger-light)] px-5 text-[13px] font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Hapus Brand"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
