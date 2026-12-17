import Link from "next/link";
import { ApplicationControls } from "@/components/admin/ApplicationControls";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const metadata = { title: "Partner applications" };

export default async function AdminApplications() {
  await requireAdmin();
  const rows = await sql<{ id: string; business_name: string; contact_name: string; phone: string; email: string | null; category: string; address: string; web_or_instagram: string | null; proposed_discount: number; status: string; admin_note: string | null; created_at: Date }[]>`
    select * from partner_applications order by (status = 'new') desc, created_at desc limit 200`;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Partner applications</h1>
        <p className="mt-1 text-mist">Approve an application, then <Link href="/admin/partners/new" className="text-gold-light underline">add the partner</Link> once the offer is agreed.</p>
      </div>
      {rows.length === 0 ? (
        <p className="card p-10 text-center text-mist">No applications yet.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((a) => (
            <li key={a.id} className="card grid gap-5 p-5 md:grid-cols-[1fr_240px]">
              <div className="text-[14.5px]">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-semibold">{a.business_name}</span>
                  <span className="chip capitalize">{a.category}</span>
                  <span className="font-semibold text-gold-light">{a.proposed_discount}% proposed</span>
                </p>
                <p className="mt-2">{a.contact_name} · <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="text-gold-light">{a.phone}</a>{a.email && <> · <a href={`mailto:${a.email}`} className="text-gold-light">{a.email}</a></>}</p>
                <p className="mt-1 text-mist">{a.address}</p>
                {a.web_or_instagram && <p className="mt-1 text-mist">{a.web_or_instagram}</p>}
                <p className="mt-2 text-[12px] text-mist-2">Received {a.created_at.toLocaleString("en-GB")}</p>
              </div>
              <ApplicationControls id={a.id} status={a.status} note={a.admin_note} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
