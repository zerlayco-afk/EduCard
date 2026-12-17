import { ActionButton } from "@/components/admin/ActionButton";
import { setUserDisabled } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const metadata = { title: "Customers" };

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin();
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const like = `%${q.replace(/[%_\\]/g, (c) => "\\" + c)}%`;
  const rows = await sql<{ id: string; full_name: string; email: string; phone: string | null; role: string; referral_code: string; created_at: Date; disabled_at: Date | null; m_status: string | null; card_number: string | null; refs: number }[]>`
    select u.id, u.full_name, u.email::text as email, u.phone, u.role, u.referral_code, u.created_at, u.disabled_at,
           case when m.status = 'active' and m.expires_at is not null and m.expires_at < now() then 'expired' else m.status end as m_status, m.card_number,
           (select count(*) from referrals r where r.referrer_id = u.id)::int as refs
    from users u left join memberships m on m.user_id = u.id
    where ${q} = '' or u.full_name ilike ${like} or u.email::text ilike ${like} or u.referral_code ilike ${like} or m.card_number ilike ${like}
    order by u.created_at desc limit 200`;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Customers</h1>
      <form className="flex max-w-lg gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, email, card or referral code" className="input !py-2.5" aria-label="Search customers" />
        <button className="btn-quiet btn-sm">Search</button>
      </form>
      <div className="card overflow-x-auto p-2">
        <table className="table">
          <thead><tr><th>Customer</th><th>Membership</th><th>Referral code</th><th>Referred</th><th>Joined</th><th /></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className={u.disabled_at ? "opacity-50" : ""}>
                <td><span className="font-semibold">{u.full_name}</span> {u.role === "admin" && <span className="chip ml-1 !py-0 !text-[11px]">admin</span>}<span className="block text-[13px] text-mist">{u.email}{u.phone && ` · ${u.phone}`}</span></td>
                <td>{u.m_status ? <><span className={u.m_status === "active" ? "text-success" : "text-danger"}>{u.m_status}</span><span className="block font-mono text-[12px] text-mist">{u.card_number}</span></> : <span className="text-mist">None</span>}</td>
                <td className="font-mono text-[13px]">{u.referral_code}</td>
                <td>{u.refs}</td>
                <td>{u.created_at.toLocaleDateString("en-GB")}</td>
                <td className="text-right">
                  {u.id !== me.id && (u.disabled_at
                    ? <ActionButton action={setUserDisabled.bind(null, u.id, false)}>Enable</ActionButton>
                    : <ActionButton action={setUserDisabled.bind(null, u.id, true)} confirm={`Disable ${u.full_name}? They’ll be signed out and their QR stops verifying.`} className="btn-danger btn-sm">Disable</ActionButton>)}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-mist">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
