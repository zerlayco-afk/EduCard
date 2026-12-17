import { ActionButton } from "@/components/admin/ActionButton";
import { refund } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { azn } from "@/lib/site";

export const metadata = { title: "Purchases" };

const COLORS: Record<string, string> = { paid: "text-success", failed: "text-danger", refunded: "text-gold-light", pending: "text-mist", expired: "text-mist" };

export default async function AdminPurchases() {
  await requireAdmin();
  const [orders, events] = await Promise.all([
    sql<{ id: string; full_name: string; email: string; provider: string; amount_minor: number; status: string; card_mask: string | null; failure_reason: string | null; test_mode: boolean; created_at: Date; paid_at: Date | null }[]>`
      select o.id, u.full_name, u.email::text as email, o.provider, o.amount_minor, o.status, o.card_mask, o.failure_reason, o.test_mode, o.created_at, o.paid_at
      from payment_orders o join users u on u.id = o.user_id order by o.created_at desc limit 200`,
    sql<{ id: number; provider: string; verified: boolean; outcome: string; detail: Record<string, unknown>; created_at: Date }[]>`
      select id, provider, verified, outcome, detail, created_at from payment_events order by id desc limit 30`,
  ]);
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold">Membership purchases</h1>
      <div className="card overflow-x-auto p-2">
        <table className="table">
          <thead><tr><th>Created</th><th>Customer</th><th>Amount</th><th>Provider</th><th>Status</th><th /></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.created_at.toLocaleString("en-GB")}<span className="block font-mono text-[11px] text-mist-2">{o.id.slice(0, 8)}</span></td>
                <td>{o.full_name}<span className="block text-[12.5px] text-mist">{o.email}</span></td>
                <td>{azn(o.amount_minor)}</td>
                <td>{o.provider}{o.test_mode && <span className="badge-demo ml-1.5">Test</span>}{o.card_mask && <span className="block font-mono text-[12px] text-mist">{o.card_mask}</span>}</td>
                <td className={`capitalize ${COLORS[o.status] ?? ""}`}>{o.status}{o.failure_reason && <span className="block text-[12px] normal-case text-mist">{o.failure_reason}</span>}</td>
                <td className="text-right">{o.status === "paid" && <ActionButton action={refund.bind(null, o.id)} confirm="Refund this order? The membership it granted is revoked and any referral reward is reversed." className="btn-danger btn-sm">Refund</ActionButton>}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-mist">No purchases yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <section>
        <h2 className="font-display text-xl font-semibold">Payment notification log</h2>
        <p className="mt-1 text-[14px] text-mist">Every message from the payment provider, including rejected ones (bad signature, amount mismatch).</p>
        <div className="card mt-4 overflow-x-auto p-2">
          <table className="table">
            <thead><tr><th>Time</th><th>Provider</th><th>Signature</th><th>Outcome</th><th>Detail</th></tr></thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td>{e.created_at.toLocaleString("en-GB")}</td>
                  <td>{e.provider}</td>
                  <td className={e.verified ? "text-success" : "text-danger"}>{e.verified ? "Verified" : "Rejected"}</td>
                  <td>{e.outcome}</td>
                  <td className="max-w-xs truncate font-mono text-[12px] text-mist">{JSON.stringify(e.detail)}</td>
                </tr>
              ))}
              {events.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-mist">No notifications yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
