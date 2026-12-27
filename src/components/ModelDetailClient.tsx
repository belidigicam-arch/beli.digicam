"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  MessageCircle,
  ExternalLink,
  AlertCircle,
  Sparkles,
  LayoutGrid,
  Grid3x3,
} from "lucide-react";
import { SpecimenFrame } from "./SpecimenFrame";
import { GalleryLightbox } from "./GalleryExplorer";
import { formatRupiah, getSafeInstagramHref } from "./format";
import type { Brand, CameraModel, GalleryItem } from "@/types/catalog";

interface ModelDetailClientProps {
  brand: Brand;
  model: CameraModel;
  gallery: GalleryItem[];
}

function formatIso(iso: string): string {
  const trimmed = (iso || "").trim();
  if (!trimmed) return "ISO 100";
  return trimmed.toUpperCase().startsWith("ISO") ? trimmed : `ISO ${trimmed}`;
}

const CAMERA_ANGLES = [
  { id: "depan", field: "front", label: "DEPAN", detail: "BRUSHED SILVER BODY" },
  {
    id: "belakang",
    field: "back",
    label: "BELAKANG",
    detail: "LCD & TOMBOL NAVIGASI",
  },
  {
    id: "top",
    field: "top",
    label: "TOP PLATE",
    detail: "SHUTTER & MODE DIAL",
  },
  {
    id: "bawah",
    field: "bottom",
    label: "BAWAH",
    detail: "BASE PLATE & KOMPARTEMEN BATERAI",
  },
] as const;

export function ModelDetailClient({
  brand,
  model,
  gallery,
}: ModelDetailClientProps) {
  const [activeAngle, setActiveAngle] =
    useState<(typeof CAMERA_ANGLES)[number]["id"]>("depan");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryViewMode, setGalleryViewMode] = useState<"large" | "small">(
    "large"
  );

  const currentAngle =
    CAMERA_ANGLES.find((a) => a.id === activeAngle) ?? CAMERA_ANGLES[0];
  const currentSrc = model.product_images?.[currentAngle.field];
  const includedImage = model.product_images?.included?.trim() || "";

  const specRows = [
    { label: "Sensor", value: model.specs.sensor },
    ...(model.specs.processor
      ? [{ label: "Prosesor", value: model.specs.processor }]
      : []),
    { label: "Lensa", value: model.specs.lens },
    { label: "Rentang ISO", value: model.specs.iso },
    { label: "Layar & Memori", value: model.specs.screen_storage },
    { label: "Tahun Rilis", value: model.specs.year },
  ];

  const displayedGallery =
    galleryViewMode === "small" ? gallery : gallery.slice(0, 4);
  const safeInstagramUrl = getSafeInstagramHref(model.instagram_url);
  const defectNotes = Array.isArray(model.defect_notes)
    ? model.defect_notes
    : [];
  const isSoldOut = Boolean(model.is_sold_out);

  return (
    <div>
      {/* Main 2-column Detail Grid */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Light Glass Photo Preview Stage (4 Angles) */}
        <div className="lg:sticky lg:top-24 lg:col-span-6 lg:self-start">
          <div className="glass-light rounded-[20px] p-3">
            <SpecimenFrame
              key={`${activeAngle}-${currentSrc || "placeholder"}`}
              src={currentSrc}
              alt={`${model.name} - ${currentAngle.label}`}
              label={`${model.name.toUpperCase()} · ${currentAngle.detail}`}
              variant="camera"
              tone="light"
              aspectClassName="aspect-[4/5]"
              className="rounded-[14px]"
            />
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CAMERA_ANGLES.map((angle) => {
              const isSelected = activeAngle === angle.id;
              const angleSrc = model.product_images?.[angle.field];
              return (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setActiveAngle(angle.id)}
                  className={`flex h-20 flex-col items-center justify-center gap-1.5 rounded-[12px] border px-2 font-mono text-[11px] font-medium tracking-[0.06em] transition-colors ${
                    isSelected
                      ? "border-[var(--obsidian)] bg-white/85 text-[var(--obsidian)] shadow-sm"
                      : "glass-light text-[var(--charcoal)] hover:border-white hover:text-[var(--obsidian)]"
                  }`}
                >
                  {angleSrc && (
                    <div className="h-10 w-8 overflow-hidden rounded-[6px] border border-[#151618]/10 bg-white/80">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={angleSrc}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    {isSelected && (
                      <span
                        className="h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--accent-red)]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{angle.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Title, Price, Actions, Specs, Checklist & Defect Notes */}
        <div className="lg:col-span-6">
          <div className="glass-light rounded-[20px] p-6">
            <h1 className="font-display text-[38px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--obsidian)] sm:text-[46px]">
              {model.name}
            </h1>

            {/* Prominent Cormorant Italic Price + Sold Out Status */}
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span
                className={`font-display text-[30px] font-semibold leading-none tracking-[-0.015em] sm:text-[34px] ${
                  isSoldOut
                    ? "text-[var(--charcoal)] line-through"
                    : "text-[var(--obsidian)]"
                }`}
              >
                {formatRupiah(model.price)}
              </span>

              {isSoldOut ? (
                <span className="inline-flex items-center rounded-full border border-[#B42318]/25 bg-[#FEF3F2] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--danger-light)]">
                  Sold Out
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-[#1F7A4D]/25 bg-[#EEF7F2] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--success-light)]">
                  Tersedia
                </span>
              )}
            </div>

            <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.6] text-[var(--charcoal)]">
              {model.summary}
            </p>

            {/* Stacked Action Links: Instagram first, Contact directly below */}
            <div className="mt-5 flex flex-col gap-2.5">
              {safeInstagramUrl && (
                <a
                  href={safeInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-light inline-flex h-11 w-full items-center justify-between rounded-full px-5 text-[14px] font-medium"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>Lihat Postingan di Instagram</span>
                  </span>
                  <ExternalLink
                    className="h-4 w-4 text-[var(--charcoal)]"
                    strokeWidth={1.6}
                  />
                </a>
              )}

              <Link
                href={`/contact?model=${encodeURIComponent(model.name)}`}
                className="btn-metal inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
                <span>Hubungi Kami (Contact)</span>
              </Link>
            </div>
          </div>

          {/* Spesifikasi Teknis */}
          <section className="glass-light mt-5 rounded-[18px] p-5">
            <h2 className="font-display text-[24px] font-semibold text-[var(--obsidian)]">
              Spesifikasi Teknis
            </h2>
            <dl className="mt-2 divide-y divide-[#151618]/10">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-3 first:pt-2 last:pb-1"
                >
                  <dt className="text-[13px] font-medium text-[var(--charcoal)]">
                    {row.label}
                  </dt>
                  <dd className="text-right font-mono text-[13px] font-medium text-[var(--obsidian)]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Kelengkapan Unit */}
          <section className="glass-light mt-5 rounded-[18px] p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-[24px] font-semibold text-[var(--obsidian)]">
                Kelengkapan Unit
              </h2>
              <span className="font-mono text-[12px] font-medium text-[var(--success-light)]">
                {model.included_items.length} item
              </span>
            </div>

            {model.included_items.length === 0 && !includedImage ? (
              <p className="mt-3 text-[13px] text-[var(--charcoal)]">
                Belum ada rincian kelengkapan unit.
              </p>
            ) : (
              <div className="mt-3.5 flex flex-col gap-4 sm:flex-row sm:items-start">
                {includedImage && (
                  <div className="w-full shrink-0 sm:w-[180px]">
                    <SpecimenFrame
                      src={includedImage}
                      alt={`${model.name} - Kelengkapan Unit`}
                      label="KELENGKAPAN UNIT"
                      variant="photo"
                      tone="light"
                      aspectClassName="aspect-[4/5]"
                    />
                  </div>
                )}
                {model.included_items.length > 0 && (
                  <ul className="flex-1 space-y-2.5">
                    {model.included_items.map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
                        className="flex items-start gap-2.5 text-[14px] text-[var(--obsidian)]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--obsidian)]"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {/* Catatan Kondisi & Minus */}
          <section className="glass-light mt-5 rounded-[18px] p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-[24px] font-semibold text-[var(--obsidian)]">
                Catatan Kondisi &amp; Minus
              </h2>
              {defectNotes.length > 0 ? (
                <span className="font-mono text-[12px] font-medium text-[var(--danger-light)]">
                  {defectNotes.length} catatan
                </span>
              ) : (
                <span className="font-mono text-[12px] font-medium text-[var(--success-light)]">
                  Mulus
                </span>
              )}
            </div>

            {defectNotes.length === 0 ? (
              <div className="mt-3 flex items-center gap-2.5 rounded-[12px] border border-[#1F7A4D]/20 bg-[#EEF7F2]/80 px-4 py-3 text-[14px] text-[var(--success-light)]">
                <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                <p>Unit dalam kondisi mulus, tidak ada catatan minus.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {defectNotes.map((note, idx) => (
                  <div
                    key={note.id || `defect-${idx}`}
                    className="flex flex-col gap-3 rounded-[12px] border border-[#151618]/10 bg-white/60 p-3.5 sm:flex-row sm:items-center"
                  >
                    {note.image_url && (
                      <div className="w-full shrink-0 sm:w-[132px]">
                        <SpecimenFrame
                          src={note.image_url}
                          alt={`Catatan kondisi ${idx + 1}: ${note.description}`}
                          label={`MINUS ${String(idx + 1).padStart(2, "0")}`}
                          variant="photo"
                          tone="light"
                          aspectClassName="aspect-[4/5]"
                        />
                      </div>
                    )}
                    <div className="flex items-start gap-2 text-[14px] leading-relaxed text-[var(--obsidian)]">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger-light)]"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      <p className="whitespace-pre-line">{note.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Hasil Foto Kamera Strip */}
      <section className="mt-14 border-t border-[#151618]/12 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[var(--obsidian)] sm:text-[36px]">
            Hasil Foto Kamera
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            {gallery.length > 0 && (
              <div
                className="inline-flex items-center rounded-full border border-[#151618]/12 bg-white/70 p-1"
                role="group"
                aria-label="Ukuran tampilan hasil foto"
              >
                <button
                  type="button"
                  onClick={() => setGalleryViewMode("large")}
                  aria-pressed={galleryViewMode === "large"}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] transition-colors ${
                    galleryViewMode === "large"
                      ? "bg-[var(--obsidian)] font-semibold text-[var(--highlight)] shadow-sm"
                      : "font-medium text-[var(--charcoal)] hover:text-[var(--obsidian)]"
                  }`}
                >
                  <LayoutGrid
                    className="h-3.5 w-3.5"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Large</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryViewMode("small")}
                  aria-pressed={galleryViewMode === "small"}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] transition-colors ${
                    galleryViewMode === "small"
                      ? "bg-[var(--obsidian)] font-semibold text-[var(--highlight)] shadow-sm"
                      : "font-medium text-[var(--charcoal)] hover:text-[var(--obsidian)]"
                  }`}
                >
                  <Grid3x3
                    className="h-3.5 w-3.5"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Small</span>
                </button>
              </div>
            )}
            <Link
              href={`/gallery?model=${encodeURIComponent(model.slug)}`}
              className="btn-ghost-light inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium"
            >
              Lihat Semua {gallery.length} Foto
            </Link>
          </div>
        </div>

        {displayedGallery.length === 0 ? (
          <div className="glass-light mt-5 rounded-[16px] px-6 py-10 text-center">
            <p className="text-[14px] text-[var(--charcoal)]">
              Belum ada sampel foto yang diunggah untuk {brand.name}{" "}
              {model.name}.
            </p>
          </div>
        ) : (
          <div
            className={
              galleryViewMode === "large"
                ? "mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                : "mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
            }
          >
            {displayedGallery.map((photo, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className={
                    galleryViewMode === "large"
                      ? "glass-light group flex flex-col rounded-[16px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
                      : "glass-light group flex flex-col rounded-[12px] p-1.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
                  }
                >
                  <SpecimenFrame
                    src={photo.image_url}
                    alt={photo.title}
                    label={`SAMPEL ${num} · ${(photo.category_tag || "SAMPLE").toUpperCase()}`}
                    variant="photo"
                    tone="light"
                    aspectClassName="aspect-[3/4]"
                    className={
                      galleryViewMode === "small" ? "rounded-[8px]" : undefined
                    }
                  />
                  {galleryViewMode === "large" ? (
                    <div className="mt-3 px-0.5">
                      <p className="line-clamp-1 text-[14px] font-semibold text-[var(--obsidian)]">
                        {photo.title}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--charcoal)]">
                        {formatIso(photo.exif.iso)} · {photo.exif.aperture} ·{" "}
                        {photo.exif.shutter}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-1.5 px-1 pb-0.5">
                      <p className="line-clamp-1 text-[11px] font-medium text-[var(--obsidian)]">
                        {photo.title}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <GalleryLightbox
        items={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(next) => setLightboxIndex(next)}
      />
    </div>
  );
}
