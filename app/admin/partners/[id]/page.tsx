import { notFound } from "next/navigation";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { getAllCategories, type Partner } from "@/lib/server/partners";

export const metadata = { title: "Edit partner" };

export default async function EditPartner({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [[p], categories] = await Promise.all([sql<Partner[]>`select * from partners where id = ${id}`, getAllCategories()]);
  if (!p) notFound();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Edit {p.name}</h1>
      <PartnerForm partner={p} categories={categories} />
    </div>
  );
}
