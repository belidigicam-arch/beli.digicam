import { notFound } from "next/navigation";
import { getBrandBySlug, getModels } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FolderBreadcrumb } from "@/components/FolderBreadcrumb";
import { BrandFilterClient } from "@/components/BrandFilterClient";

export const dynamic = "force-dynamic";

interface BrandPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const [brand, models, auth] = await Promise.all([
    getBrandBySlug(slug),
    getModels({ brand_slug: slug }),
    verifyAdminSession(),
  ]);

  if (!brand) {
    notFound();
  }

  const modelPreviewNames = models.map((m) => m.name).join(" & ");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} />

      <main className="flex-1">
        {/* Full-bleed Dark Concrete Brand Header */}
        <section className="hero-dark-surface relative overflow-hidden border-b border-white/10">
          <div
            className="noise pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1200px] px-5 pt-6 pb-12 sm:px-6 lg:px-8 lg:pb-14">
            <FolderBreadcrumb
              tone="dark"
              segments={[
                { label: "Beranda", href: "/" },
                { label: brand.name, active: true },
              ]}
            />

            <div className="mt-7 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h1 className="font-display text-[44px] font-medium leading-[1.05] tracking-[-0.02em] text-[var(--highlight)] sm:text-[56px]">
                  {brand.name}
                </h1>
                <p className="mt-3 max-w-[540px] text-[15px] leading-[1.6] text-[var(--mist)]">
                  {brand.description}
                </p>
                <p className="mt-4 font-mono text-[12px] text-[var(--mist)]/90">
                  {models.length} Model
                  {modelPreviewNames ? ` · ${modelPreviewNames}` : ""}
                </p>
              </div>

              <div className="relative flex items-center justify-center lg:col-span-5 lg:justify-end">
                <div className="relative flex w-full max-w-[300px] items-center justify-center sm:max-w-[340px]">
                  <div
                    className="pointer-events-none absolute inset-4 rounded-full bg-[var(--mist)]/20 blur-2xl"
                    aria-hidden="true"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/retro-silver-slim-3d-nobg.png"
                    alt={`Kamera digital klasik ${brand.name}`}
                    className="camera-hero-shadow relative z-10 h-auto w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Chips & Model Cards Grid on Morning Mist */}
        <section className="band-mist py-10 sm:py-12">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
            <BrandFilterClient brand={brand} models={models} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
