import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import {
  getAllGalleryItems,
  getBrands,
  getCameraDetail,
  getFeaturedCameraDetail,
  getModels,
} from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SpecimenFrame } from "@/components/SpecimenFrame";
import { formatRupiah } from "@/components/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brands, allModels, allGallery, initialFeaturedDetail, auth] =
    await Promise.all([
      getBrands(),
      getModels(),
      getAllGalleryItems(),
      getFeaturedCameraDetail(),
      verifyAdminSession(),
    ]);

  let featuredDetail = initialFeaturedDetail;
  if (!featuredDetail && allModels.length > 0) {
    const candidate =
      allModels.find((m) => Boolean(m.product_images?.front)) ?? allModels[0];
    featuredDetail = await getCameraDetail(candidate.slug);
  }

  const budgetTiers = [
    {
      index: "01",
      label: "Di bawah Rp 500rb",
      href: "/search?max_price=500000&sort=price_asc",
      count: allModels.filter((m) => (m.price ?? 0) <= 500_000).length,
    },
    {
      index: "02",
      label: "Rp 500rb – 1 Juta",
      href: "/search?min_price=500000&max_price=1000000&sort=price_asc",
      count: allModels.filter(
        (m) => (m.price ?? 0) >= 500_000 && (m.price ?? 0) <= 1_000_000
      ).length,
    },
    {
      index: "03",
      label: "Rp 1 – 1,5 Juta",
      href: "/search?min_price=1000000&max_price=1500000&sort=price_asc",
      count: allModels.filter(
        (m) => (m.price ?? 0) >= 1_000_000 && (m.price ?? 0) <= 1_500_000
      ).length,
    },
    {
      index: "04",
      label: "> Rp 1,5 Juta",
      href: "/search?min_price=1500000&sort=price_desc",
      count: allModels.filter((m) => (m.price ?? 0) >= 1_500_000).length,
    },
  ];

  const featuredGalleryItems = allGallery.slice(0, 6);

  const featuredFullName = featuredDetail
    ? featuredDetail.model.name
        .toLowerCase()
        .startsWith(featuredDetail.brand.name.toLowerCase())
      ? featuredDetail.model.name
      : `${featuredDetail.brand.name} ${featuredDetail.model.name}`
    : "";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} />

      <main className="flex-1">
        {/* 1. Full-bleed Dark Concrete Hero */}
        <section className="hero-dark-surface relative overflow-hidden border-b border-white/10">
          <div
            className="noise pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          <div className="hero-enter relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
            <div className="lg:col-span-6">
              <h1 className="font-display text-[46px] font-medium leading-[1.02] tracking-[-0.02em] text-[var(--highlight)] sm:text-[64px] lg:text-[74px]">
                Katalog dan galeri kamera digital beli.digicam
              </h1>
              <p className="mt-5 max-w-[480px] text-[15px] leading-[1.6] text-[var(--mist)]/80 sm:text-[16px]">
                Telusuri kategori merek, rincian kelengkapan unit, dan arsip
                hasil foto asli tiap kamera.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#brand-category"
                  className="btn-metal inline-flex h-11 items-center justify-center rounded-full px-6 text-[14px] font-semibold"
                >
                  Jelajahi Brand
                </a>
                <Link
                  href="/gallery"
                  className="btn-ghost inline-flex h-11 items-center justify-center rounded-full px-6 text-[14px] font-medium"
                >
                  Lihat Galeri Foto
                </Link>
              </div>
            </div>

            {/* Floating Silver Camera + Soft Morning Mist Glow + Faint Floor Reflection */}
            <div className="relative flex flex-col items-center justify-center lg:col-span-6 lg:items-end">
              <div className="relative flex w-full max-w-[440px] flex-col items-center sm:max-w-[500px]">
                <div
                  className="pointer-events-none absolute inset-6 rounded-full bg-[var(--mist)]/25 blur-3xl"
                  aria-hidden="true"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/retro-silver-slim-3d-nobg.png"
                  alt="Kamera digital saku klasik bodi perak"
                  className="camera-hero-shadow relative z-10 h-auto w-full object-contain"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/retro-silver-slim-3d-nobg.png"
                  alt=""
                  aria-hidden="true"
                  className="camera-floor-reflection pointer-events-none -mt-8 hidden h-[96px] w-[86%] select-none object-contain object-bottom sm:block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Brand Category — Morning Mist Band + Light Glass Cards */}
        <section id="brand-category" className="band-mist py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <h2 className="font-display text-[34px] font-semibold tracking-[-0.02em] text-[var(--obsidian)] sm:text-[40px]">
              Brand Category
            </h2>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {brands.map((brand, index) => {
                const indexNum = String(index + 1).padStart(2, "0");
                const modelCount = brand.model_count ?? 0;
                const previewText =
                  brand.models_preview && brand.models_preview.length > 0
                    ? brand.models_preview.join(", ")
                    : "Belum ada model terdaftar";

                return (
                  <Link
                    key={brand.id}
                    href={`/brands/${brand.slug}`}
                    className="glass-light group flex flex-col justify-between rounded-[16px] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] text-[var(--charcoal)]">
                        {indexNum}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--charcoal)]">
                        {modelCount} MODEL
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <h3 className="font-display text-[30px] font-semibold leading-tight tracking-[-0.015em] text-[var(--obsidian)]">
                        {brand.name}
                      </h3>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--obsidian)] transition-transform duration-150 group-hover:translate-x-1"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-2.5 line-clamp-1 text-[13px] text-[var(--charcoal)]">
                      {previewText}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Unit Pilihan — Charcoal/Obsidian 2-Column Showcase */}
        {featuredDetail && (
          <section className="hero-dark-surface relative overflow-hidden border-t border-white/10 py-14 sm:py-20">
            <div
              className="noise pointer-events-none absolute inset-0"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
              <h2 className="font-display text-[34px] font-semibold tracking-[-0.02em] text-[var(--highlight)] sm:text-[40px]">
                Unit Pilihan
              </h2>

              <div className="mt-7 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left: Dark Glass Stage + 2 Real Gallery Thumbnails */}
                <div className="space-y-3.5 lg:col-span-6">
                  <div className="glass-dark rounded-[18px] p-3">
                    <SpecimenFrame
                      src={
                        featuredDetail.model.product_images?.front ||
                        "/images/retro-silver-slim-3d-nobg.png"
                      }
                      alt={featuredFullName}
                      label={featuredFullName.toUpperCase()}
                      variant="camera"
                      fit={
                        featuredDetail.model.product_images?.front
                          ? "cover"
                          : "contain"
                      }
                      tone="dark"
                      aspectClassName="aspect-[4/5]"
                    />
                  </div>

                  {featuredDetail.gallery.length > 0 && (
                    <div className="grid grid-cols-2 gap-3.5">
                      {featuredDetail.gallery.slice(0, 2).map((shot, idx) => (
                        <div
                          key={shot.id}
                          className="glass-dark rounded-[14px] p-2.5"
                        >
                          <SpecimenFrame
                            src={shot.image_url}
                            alt={shot.title}
                            label={`SAMPEL ${String(idx + 1).padStart(2, "0")}`}
                            variant="photo"
                            tone="dark"
                            aspectClassName="aspect-[3/4]"
                          />
                          <p className="mt-2 truncate px-0.5 text-[12px] font-medium text-[var(--highlight)]">
                            {shot.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Cormorant Model Name, Metallic Price, Summary, Top 3 Checklist & CTA */}
                <div className="glass-dark rounded-[20px] p-6 sm:p-8 lg:col-span-6">
                  <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-[var(--mist)]">
                    {featuredDetail.brand.name} ·{" "}
                    {featuredDetail.model.specs.year}
                  </p>

                  <h3 className="mt-2 font-display text-[38px] font-semibold leading-[1.06] tracking-[-0.02em] text-[var(--highlight)] sm:text-[46px]">
                    {featuredFullName}
                  </h3>

                  <p className="text-metal mt-2.5 font-display text-[32px] font-semibold leading-none sm:text-[36px]">
                    {formatRupiah(featuredDetail.model.price)}
                  </p>

                  <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.6] text-[var(--mist)]">
                    {featuredDetail.model.summary}
                  </p>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mist)]">
                      Kelengkapan Utama
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {featuredDetail.model.included_items
                        .slice(0, 3)
                        .map((item, idx) => (
                          <li
                            key={`${item}-${idx}`}
                            className="flex items-start gap-2.5 text-[14px] text-[var(--highlight)]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mist)]"
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/brands/${featuredDetail.brand.slug}/${featuredDetail.model.slug}`}
                      className="btn-metal inline-flex h-11 items-center justify-center rounded-full px-6 text-[14px] font-semibold"
                    >
                      Lihat Detail Lengkap
                    </Link>
                    <Link
                      href={`/brands/${featuredDetail.brand.slug}`}
                      className="btn-ghost inline-flex h-11 items-center justify-center rounded-full px-5 text-[13px] font-medium"
                    >
                      Semua Seri {featuredDetail.brand.name}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 6. Cari Sesuai Budget — Morning Mist Band */}
        <section className="band-mist py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[34px] font-semibold tracking-[-0.02em] text-[var(--obsidian)] sm:text-[40px]">
                Cari Sesuai Budget
              </h2>
              <Link
                href="/search"
                className="text-[13px] font-medium text-[var(--obsidian)] transition-colors hover:text-[var(--charcoal)]"
              >
                Filter kustom
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {budgetTiers.map((tier) => (
                <Link
                  key={tier.index}
                  href={tier.href}
                  className="glass-light group flex flex-col justify-between rounded-[16px] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] text-[var(--charcoal)]">
                      {tier.index}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--charcoal)]">
                      {tier.count} MODEL
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <h3 className="font-display text-[24px] font-semibold leading-snug text-[var(--obsidian)]">
                      {tier.label}
                    </h3>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--obsidian)] transition-transform duration-150 group-hover:translate-x-1"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Galeri Hasil Foto Pilihan — Obsidian + Noise Bento Grid */}
        <section className="relative overflow-hidden border-t border-white/10 bg-[var(--obsidian)] py-14 sm:py-20">
          <div
            className="noise pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-display text-[34px] font-semibold tracking-[-0.02em] text-[var(--highlight)] sm:text-[40px]">
                Galeri Hasil Foto Pilihan
              </h2>
              <Link
                href="/gallery"
                className="btn-ghost inline-flex h-10 items-center justify-center rounded-full px-5 text-[13px] font-medium"
              >
                Buka Semua Galeri
              </Link>
            </div>

            {featuredGalleryItems.length > 0 && (
              <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3">
                {featuredGalleryItems.map((item, idx) => {
                  const isLead = idx === 0;
                  const isLastMobileSpan = idx === 5;
                  const gridSpanClass = isLead
                    ? "col-span-2 md:col-span-2 md:row-span-2"
                    : isLastMobileSpan
                    ? "col-span-2 md:col-span-1"
                    : "col-span-1";

                  const exifIso = item.exif.iso
                    .toUpperCase()
                    .startsWith("ISO")
                    ? item.exif.iso
                    : `ISO ${item.exif.iso}`;

                  return (
                    <Link
                      key={item.id}
                      href={
                        item.model_slug
                          ? `/gallery?model=${encodeURIComponent(item.model_slug)}`
                          : "/gallery"
                      }
                      className={`glass-dark group flex flex-col justify-between rounded-[16px] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 ${gridSpanClass}`}
                    >
                      <SpecimenFrame
                        src={item.image_url}
                        alt={item.title}
                        label={`SAMPEL ${String(idx + 1).padStart(2, "0")}`}
                        sublabel={item.model_name}
                        variant="photo"
                        tone="dark"
                        aspectClassName={
                          isLead ? "aspect-[3/4] md:h-full md:min-h-[360px]" : "aspect-[3/4]"
                        }
                        className="flex-1"
                      />
                      <div className="mt-3 flex flex-col justify-between gap-1 px-0.5 sm:flex-row sm:items-end">
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-[var(--highlight)]">
                            {item.title}
                          </p>
                          {item.model_name && (
                            <p className="truncate text-[12px] text-[var(--mist)]">
                              {item.model_name}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 font-mono text-[11px] text-[var(--mist)]">
                          {exifIso} · {item.exif.aperture}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 8. CTA Konsultasi & Instagram — Morning Mist Band */}
        <section className="band-mist py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <div className="glass-light flex flex-col justify-between gap-6 rounded-[20px] p-7 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-[580px]">
                <h2 className="font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--obsidian)] sm:text-[42px]">
                  Cari tipe digicam tertentu?
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[var(--charcoal)]">
                  Konsultasikan seri yang Anda incar, minta video pengecekan
                  fungsi, atau pantau rilisan unit terbaru kami setiap hari.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="btn-metal inline-flex h-11 items-center justify-center rounded-full px-6 text-[14px] font-semibold"
                >
                  Hubungi Kami
                </Link>
                <a
                  href="https://www.instagram.com/beli.digicam/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-light inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium"
                >
                  <span>Instagram @beli.digicam</span>
                  <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
