"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { ArrowLeft, ArrowRight, Grid3x3, LayoutGrid, X } from "lucide-react";
import { SpecimenFrame } from "./SpecimenFrame";
import type { Brand, GalleryItem } from "@/types/catalog";

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

function formatIso(iso: string): string {
  const trimmed = (iso || "").trim();
  if (!trimmed) return "ISO 100";
  return trimmed.toUpperCase().startsWith("ISO") ? trimmed : `ISO ${trimmed}`;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;

  const handlePrev = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const handleNext = useCallback(() => {
    if (activeIndex === null || items.length === 0) return;
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || !activeItem || activeIndex === null) return null;

  const indexLabel = String(activeIndex + 1).padStart(2, "0");
  const totalLabel = String(items.length).padStart(2, "0");
  const cameraLabel = activeItem.model_name || "Kamera Klasik";
  const exifText = `${activeItem.exif.focal} · ${activeItem.exif.aperture} · ${activeItem.exif.shutter} · ${formatIso(activeItem.exif.iso)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151618]/80 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${activeItem.title}`}
      onClick={onClose}
    >
      <div
        className="glass-dark relative w-full max-w-[920px] rounded-[20px] bg-[#1C1E22]/95 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--highlight)]">
            <span
              className="h-[6px] w-[6px] rounded-full bg-[var(--accent-red)]"
              aria-hidden="true"
            />
            <span>
              {cameraLabel} — Foto {indexLabel} / {totalLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Tutup</span>
          </button>
        </div>

        {/* Image Stage */}
        <div className="relative overflow-hidden rounded-[14px] border border-white/10 bg-[var(--obsidian)]">
          <SpecimenFrame
            src={activeItem.image_url}
            alt={activeItem.title}
            label={`SAMPEL ${indexLabel} · ${activeItem.title.toUpperCase()}`}
            sublabel="ORIGINAL JPEG · TANPA FILTER"
            variant="photo"
            tone="dark"
            aspectClassName="aspect-[3/4] mx-auto max-h-[70vh]"
            className="rounded-none border-0"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Foto sebelumnya"
                className="btn-metal absolute left-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Foto berikutnya"
                className="btn-metal absolute right-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </>
          )}
        </div>

        {/* Bottom Caption & Plain Mono EXIF */}
        <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--highlight)]">
              {activeItem.title}
            </h3>
            <p className="mt-0.5 text-[13px] text-[var(--mist)]">
              {activeItem.description} · Diambil dengan {cameraLabel}
            </p>
          </div>
          <p className="font-mono text-[12px] text-[var(--mist)] sm:text-right">
            {exifText}
          </p>
        </div>
      </div>
    </div>
  );
}

interface GalleryExplorerProps {
  items: GalleryItem[];
  brands: Brand[];
  initialBrandSlug?: string;
  initialModelSlug?: string;
}

export function GalleryExplorer({
  items,
  brands,
  initialBrandSlug = "semua",
  initialModelSlug,
}: GalleryExplorerProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrandSlug);
  const [selectedModelSlug, setSelectedModelSlug] = useState<string | undefined>(
    initialModelSlug
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"large" | "small">("large");

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedModelSlug) {
        return item.model_slug === selectedModelSlug;
      }
      if (selectedBrand !== "semua") {
        return item.brand_slug === selectedBrand;
      }
      return true;
    });
  }, [items, selectedBrand, selectedModelSlug]);

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      if (item.brand_slug) {
        map.set(item.brand_slug, (map.get(item.brand_slug) ?? 0) + 1);
      }
    }
    return map;
  }, [items]);

  return (
    <div>
      {/* Filter Header */}
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="font-display text-[38px] font-medium tracking-[-0.02em] text-[var(--highlight)] sm:text-[48px]">
          Galeri Hasil Foto
        </h1>
        <span className="font-mono text-[13px] text-[var(--mist)]">
          {filteredItems.length} foto
        </span>
      </div>

      {/* Filter Chips & View Mode Toggle */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedBrand("semua");
              setSelectedModelSlug(undefined);
              setActiveIndex(null);
            }}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] transition-colors ${
              selectedBrand === "semua" && !selectedModelSlug
                ? "border-[var(--mist)] bg-white/[0.12] font-semibold text-[var(--highlight)]"
                : "glass-dark font-medium text-[var(--mist)] hover:border-white/25 hover:text-[var(--highlight)]"
            }`}
          >
            {selectedBrand === "semua" && !selectedModelSlug && (
              <span
                className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                aria-hidden="true"
              />
            )}
            <span>Semua ({items.length})</span>
          </button>

          {brands.map((brand) => {
            const count = brandCounts.get(brand.slug) ?? 0;
            if (count === 0) return null;
            const isActive = !selectedModelSlug && selectedBrand === brand.slug;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => {
                  setSelectedBrand(brand.slug);
                  setSelectedModelSlug(undefined);
                  setActiveIndex(null);
                }}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] transition-colors ${
                  isActive
                    ? "border-[var(--mist)] bg-white/[0.12] font-semibold text-[var(--highlight)]"
                    : "glass-dark font-medium text-[var(--mist)] hover:border-white/25 hover:text-[var(--highlight)]"
                }`}
              >
                {isActive && (
                  <span
                    className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {brand.name} ({count})
                </span>
              </button>
            );
          })}

          {selectedModelSlug && (
            <button
              type="button"
              onClick={() => {
                setSelectedModelSlug(undefined);
                setSelectedBrand("semua");
              }}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--mist)] bg-white/[0.12] px-4 text-[13px] font-semibold text-[var(--highlight)]"
            >
              <span
                className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                aria-hidden="true"
              />
              <span>Filter Model Aktif ×</span>
            </button>
          )}
        </div>

        <div
          className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] p-1"
          role="group"
          aria-label="Ukuran tampilan galeri"
        >
          <button
            type="button"
            onClick={() => setViewMode("large")}
            aria-pressed={viewMode === "large"}
            className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] transition-colors ${
              viewMode === "large"
                ? "bg-white/[0.16] font-semibold text-[var(--highlight)] shadow-sm"
                : "font-medium text-[var(--mist)] hover:text-[var(--highlight)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
            <span>Large</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("small")}
            aria-pressed={viewMode === "small"}
            className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] transition-colors ${
              viewMode === "small"
                ? "bg-white/[0.16] font-semibold text-[var(--highlight)] shadow-sm"
                : "font-medium text-[var(--mist)] hover:text-[var(--highlight)]"
            }`}
          >
            <Grid3x3 className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
            <span>Small</span>
          </button>
        </div>
      </div>

      {/* Photo Grid */}
      {filteredItems.length === 0 ? (
        <div className="glass-dark mt-8 rounded-[16px] px-6 py-14 text-center">
          <p className="text-[16px] font-semibold text-[var(--highlight)]">
            Belum ada foto pada kategori ini
          </p>
          <p className="mt-1 text-[14px] text-[var(--mist)]">
            Pilih merek lain atau kembali ke semua hasil foto.
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "large"
              ? "mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
              : "mt-7 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
          }
        >
          {filteredItems.map((item, idx) => {
            const sampleNum = String(idx + 1).padStart(2, "0");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={
                  viewMode === "large"
                    ? "glass-dark group flex flex-col rounded-[16px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
                    : "glass-dark group flex flex-col rounded-[12px] p-1.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
                }
              >
                <SpecimenFrame
                  src={item.image_url}
                  alt={item.title}
                  label={`SAMPEL ${sampleNum} · ${item.title.toUpperCase()}`}
                  sublabel={item.category_tag || item.model_name}
                  variant="photo"
                  tone="dark"
                  aspectClassName="aspect-[3/4]"
                  className={viewMode === "small" ? "rounded-[8px]" : undefined}
                />
                {viewMode === "large" ? (
                  <div className="mt-3 px-1 pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="line-clamp-1 text-[15px] font-semibold text-[var(--highlight)]">
                        {item.title}
                      </h2>
                      {item.model_name && (
                        <span className="shrink-0 text-[11px] font-medium text-[var(--mist)]">
                          {item.model_name}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--mist)]">
                      {formatIso(item.exif.iso)} · {item.exif.aperture} ·{" "}
                      {item.exif.shutter}
                    </p>
                  </div>
                ) : (
                  <div className="mt-1.5 px-1 pb-0.5">
                    <h2 className="line-clamp-1 text-[11px] font-medium text-[var(--highlight)]">
                      {item.title}
                    </h2>
                    {item.model_name && (
                      <p className="line-clamp-1 text-[10px] text-[var(--mist)]/80">
                        {item.model_name}
                      </p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      <GalleryLightbox
        items={filteredItems}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={(next) => setActiveIndex(next)}
      />
    </div>
  );
}
