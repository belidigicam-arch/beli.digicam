import { redirect } from "next/navigation";
import { getBrands, getModels } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { AdminModelFormClient } from "@/components/AdminModelFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewModelPage() {
  const auth = await verifyAdminSession();
  if (!auth.authenticated || !auth.isAdmin || !auth.user) {
    redirect("/login?redirect=/admin/models/new");
  }

  const [brands, models] = await Promise.all([getBrands(), getModels()]);

  return (
    <AdminModelFormClient
      mode="create"
      brands={brands}
      allModels={models}
      userEmail={auth.user.email}
    />
  );
}
