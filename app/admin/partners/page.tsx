import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ActionButton } from "@/components/admin/ActionButton";
import { deletePartner, removeDemoPartners } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const metadata: Metadata = { title: "Partners" };

export default async function AdminPartners() {
  await requireAdmin();
  const rows = await sql<{ id: string; slug: string; name: string; category: string; discount_pct: number; district: string; active: boolean; featured: boolean; is_demo: boolean; located: boolean; favs: number }[]>`
    select p.id, p.slug, p.name, p.category, p.discount_pct, p.district, p.active, p.featured, p.is_demo, (p.lat is not null) as located,
           (select count(*) from favourites f where f.partner_id = p.id)::int as favs
    from partners p order by p.is_demo, p.name`;
  const demo = rows.filter((r) => r.is_demo).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Partners & discounts</h1>
        <div className="flex gap-2">
          {demo > 0 && <ActionButton action={removeDemoPartners} confirm={`Remove all ${demo} demo listings?`} className="btn-danger btn-sm">Remove {demo} demo entries</ActionButton>}
          <Link href="/admin/partners/new" className="btn-gold btn-sm"><Plus className="size-4" /> Add partner</Link>
        </div>
      </div>
      <div className="card overflow-x-auto p-2">
        <table className="table">
          <thead><tr><th>Name</th><th>Category</th><th>Discount</th><th>District</th><th>Status</th><th>Saved</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/partners/${r.id}`} className="font-semibold hover:text-gold-light">{r.name}</Link>
                  {r.is_demo && <span className="badge-demo ml-2">Demo</span>}
                </td>
                <td className="capitalize">{r.category}</td>
                <td className="font-semibold text-gold-light">{r.discount_pct}%</td>
                <td>{r.district || "—"}{!r.located && <span className="block text-[12px] text-danger">Not on map</span>}</td>
                <td>{r.active ? "Active" : <span className="text-mist">Hidden</span>}{r.featured && <span className="block text-[12px] text-gold">Featured</span>}</td>
                <td>{r.favs}</td>
                <td className="whitespace-nowrap text-right">
                  <Link href={`/admin/partners/${r.id}`} className="btn-quiet btn-sm mr-2">Edit</Link>
                  <ActionButton action={deletePartner.bind(null, r.id)} confirm={`Delete ${r.name}? This can’t be undone.`} className="btn-danger btn-sm">Delete</ActionButton>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-mist">No partners yet. Add your first one.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
