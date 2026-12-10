import { notFound, redirect } from "next/navigation";
import { getBrands, getCameraDetail, getModels } from "@/lib/data/catalog";
import { verifyAdminSession } from "@/lib/security/validation";
import { AdminModelFormClient } from "@/components/AdminModelFormClient";

export const dynamic = "force-dynamic";

interface AdminEditModelPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditModelPage({
  params,
}: AdminEditModelPageProps) {
  const { id } = await params;
  const auth = await verifyAdminSession();
  if (!auth.authenticated || !auth.isAdmin || !auth.user) {
    redirect(`/login?redirect=/admin/models/${encodeURIComponent(id)}/edit`);
  }

  const [brands, allModels, detail] = await Promise.all([
    getBrands(),
    getModels(),
    getCameraDetail(id),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <AdminModelFormClient
      mode="edit"
      brands={brands}
      allModels={allModels}
      initialModel={detail.model}
      initialGallery={detail.gallery}
      userEmail={auth.user.email}
    />
  );
}
