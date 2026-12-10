import { notFound } from "next/navigation";
import { getCameraDetail } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FolderBreadcrumb } from "@/components/FolderBreadcrumb";
import { ModelDetailClient } from "@/components/ModelDetailClient";

export const dynamic = "force-dynamic";

interface ModelDetailPageProps {
  params: Promise<{ slug: string; modelSlug: string }>;
}

export default async function ModelDetailPage({ params }: ModelDetailPageProps) {
  const { slug, modelSlug } = await params;
  const [detail, auth] = await Promise.all([
    getCameraDetail(modelSlug),
    verifyAdminSession(),
  ]);

  if (!detail || detail.brand.slug !== slug) {
    notFound();
  }

  const displayTitle = detail.model.name
    .toLowerCase()
    .startsWith(detail.brand.name.toLowerCase())
    ? detail.model.name
    : `${detail.brand.name} ${detail.model.name}`;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} />

      <main className="band-mist flex-1 py-8 sm:py-10">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <FolderBreadcrumb
            tone="light"
            segments={[
              { label: "Beranda", href: "/" },
              { label: detail.brand.name, href: `/brands/${detail.brand.slug}` },
              { label: detail.model.name, active: true },
            ]}
          />

          <ModelDetailClient
            brand={detail.brand}
            model={{ ...detail.model, name: displayTitle }}
            gallery={detail.gallery}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
