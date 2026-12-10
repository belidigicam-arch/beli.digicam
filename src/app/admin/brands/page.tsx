import { redirect } from "next/navigation";
import { getBrands, getModels } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { AdminBrandsClient } from "@/components/AdminBrandsClient";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const auth = await verifyAdminSession();
  if (!auth.authenticated || !auth.isAdmin || !auth.user) {
    redirect("/login?redirect=/admin/brands");
  }

  const [brands, models] = await Promise.all([getBrands(), getModels()]);

  return (
    <AdminBrandsClient
      initialBrands={brands}
      models={models}
      userEmail={auth.user.email}
    />
  );
}
