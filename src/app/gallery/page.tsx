import { getAllGalleryItems, getBrands } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FolderBreadcrumb } from "@/components/FolderBreadcrumb";
import { GalleryExplorer } from "@/components/GalleryExplorer";

export const dynamic = "force-dynamic";

interface GalleryPageProps {
  searchParams: Promise<{ brand?: string; model?: string }>;
}

export default async function GalleryPage({ searchParams }: GalleryPageProps) {
  const params = await searchParams;
  const initialBrandSlug =
    typeof params?.brand === "string" && params.brand ? params.brand : "semua";
  const initialModelSlug =
    typeof params?.model === "string" && params.model ? params.model : undefined;

  const [items, brands, auth] = await Promise.all([
    getAllGalleryItems(),
    getBrands(),
    verifyAdminSession(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} />

      <main className="relative flex-1 overflow-hidden bg-[var(--obsidian)] py-8 sm:py-10">
        <div
          className="noise pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <FolderBreadcrumb
            tone="dark"
            segments={[
              { label: "Beranda", href: "/" },
              { label: "Galeri Foto", active: true },
            ]}
          />

          <GalleryExplorer
            items={items}
            brands={brands}
            initialBrandSlug={initialBrandSlug}
            initialModelSlug={initialModelSlug}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
