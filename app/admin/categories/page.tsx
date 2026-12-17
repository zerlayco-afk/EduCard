import { ActionButton } from "@/components/admin/ActionButton";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { CategoryIcon, ICON_NAMES } from "@/components/ui/CategoryIcon";
import { deleteCategory } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const metadata = { title: "Categories" };

export default async function AdminCategories() {
  await requireAdmin();
  const rows = await sql<{ slug: string; name: string; description: string; icon: string; sort: number; active: boolean; n: number }[]>`
    select c.*, (select count(*) from partners p where p.category = c.slug)::int as n from categories c order by sort, name`;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Categories</h1>
      <div className="card overflow-x-auto p-2">
        <table className="table">
          <thead><tr><th>Category</th><th>Slug</th><th>Order</th><th>Partners</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.slug}>
                <td><span className="flex items-center gap-2 font-semibold"><CategoryIcon name={c.icon} className="size-4 text-gold" /> {c.name}</span><span className="text-[12.5px] text-mist">{c.description}</span></td>
                <td className="font-mono text-[13px]">{c.slug}</td>
                <td>{c.sort}</td>
                <td>{c.n}</td>
                <td>{c.active ? "Active" : <span className="text-mist">Hidden</span>}</td>
                <td className="text-right"><ActionButton action={deleteCategory.bind(null, c.slug)} confirm={`Delete ${c.name}?`} className="btn-danger btn-sm">Delete</ActionButton></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CategoryForm icons={ICON_NAMES} />
    </div>
  );
}
