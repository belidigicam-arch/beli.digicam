import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getBrands,
  getModels,
  getCatalogStats,
} from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import {
  AdminDashboardClient,
  AdminDashboardSkeleton,
} from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

async function AdminDashboardLoader({ userEmail }: { userEmail?: string }) {
  const [brands, models, stats] = await Promise.all([
    getBrands(),
    getModels(),
    getCatalogStats(),
  ]);

  return (
    <AdminDashboardClient
      brands={brands}
      initialModels={models}
      totalGalleryCount={stats.totalGallery}
      userEmail={userEmail}
    />
  );
}

export default async function AdminDashboardPage() {
  const auth = await verifyAdminSession();
  if (!auth.authenticated || !auth.isAdmin || !auth.user) {
    redirect("/login?redirect=/admin");
  }

  return (
    <Suspense
      fallback={
        <div className="band-mist min-h-screen p-6 sm:p-10">
          <div className="mx-auto max-w-[1100px]">
            <AdminDashboardSkeleton />
          </div>
        </div>
      }
    >
      <AdminDashboardLoader userEmail={auth.user.email} />
    </Suspense>
  );
}
