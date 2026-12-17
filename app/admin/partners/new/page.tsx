import { PartnerForm } from "@/components/admin/PartnerForm";
import { requireAdmin } from "@/lib/server/auth";
import { getAllCategories } from "@/lib/server/partners";

export const metadata = { title: "Add partner" };

export default async function NewPartner() {
  await requireAdmin();
  const categories = await getAllCategories();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Add partner</h1>
      <PartnerForm categories={categories} />
    </div>
  );
}
