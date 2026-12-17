import { ActionButton } from "@/components/admin/ActionButton";
import { decidePayout, decideReward } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { settleRewards } from "@/lib/server/payments";
import { azn } from "@/lib/site";

export const metadata = { title: "Referral rewards" };

export default async function AdminReferrals() {
  await requireAdmin();
  await settleRewards();
  const [held, payouts, recent, [totals]] = await Promise.all([
    sql<{ id: string; amount_minor: number; note: string | null; created_at: Date; referrer: string; referrer_email: string; referred: string }[]>`
      select l.id, l.amount_minor, l.note, l.created_at, ru.full_name as referrer, ru.email::text as referrer_email, du.full_name as referred
      from reward_ledger l join referrals r on r.id = l.referral_id join users ru on ru.id = r.referrer_id join users du on du.id = r.referred_id
      where l.status = 'pending' and l.available_at is null order by l.created_at`,
    sql<{ id: string; amount_minor: number; method: string; details: string | null; status: string; created_at: Date; full_name: string; email: string; phone: string | null }[]>`
      select p.id, p.amount_minor, p.method, p.details, p.status, p.created_at, u.full_name, u.email::text as email, u.phone
      from payout_requests p join users u on u.id = p.user_id order by (p.status = 'requested') desc, p.created_at desc limit 100`,
    sql<{ id: string; status: string; reject_reason: string | null; created_at: Date; referrer: string; referred: string }[]>`
      select r.id, r.status, r.reject_reason, r.created_at, ru.full_name as referrer, du.full_name as referred
      from referrals r join users ru on ru.id = r.referrer_id join users du on du.id = r.referred_id order by r.created_at desc limit 50`,
    sql<{ available: number; pending: number }[]>`
      select coalesce(sum(amount_minor) filter (where status = 'available'), 0)::int as available, coalesce(sum(amount_minor) filter (where status = 'pending'), 0)::int as pending from reward_ledger`,
  ]);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Referral rewards</h1>
        <p className="mt-1 text-mist">Outstanding balances: {azn(totals.available)} available, {azn(totals.pending)} pending. Payouts are made by your team outside the app, then recorded here.</p>
      </div>

      <section>
        <h2 className="font-display text-xl font-semibold">Held for review ({held.length})</h2>
        <div className="card mt-4 overflow-x-auto p-2">
          <table className="table">
            <thead><tr><th>Referrer</th><th>Referred</th><th>Amount</th><th>Reason</th><th /></tr></thead>
            <tbody>
              {held.map((h) => (
                <tr key={h.id}>
                  <td>{h.referrer}<span className="block text-[12.5px] text-mist">{h.referrer_email}</span></td>
                  <td>{h.referred}</td>
                  <td>{azn(h.amount_minor)}</td>
                  <td className="text-[13px] text-mist">{h.note}</td>
                  <td className="whitespace-nowrap text-right">
                    <ActionButton action={decideReward.bind(null, h.id, true)} className="btn-quiet btn-sm mr-2">Approve</ActionButton>
                    <ActionButton action={decideReward.bind(null, h.id, false)} confirm="Reject this reward?" className="btn-danger btn-sm">Reject</ActionButton>
                  </td>
                </tr>
              ))}
              {held.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-mist">Nothing to review.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Reward requests</h2>
        <div className="card mt-4 overflow-x-auto p-2">
          <table className="table">
            <thead><tr><th>Member</th><th>Type</th><th>Amount</th><th>Details</th><th>Status</th><th /></tr></thead>
            <tbody>
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td>{p.full_name}<span className="block text-[12.5px] text-mist">{p.email}{p.phone && ` · ${p.phone}`}</span></td>
                  <td>{p.method === "withdrawal" ? "Withdrawal" : "Toward EduCard"}</td>
                  <td>{azn(p.amount_minor)}</td>
                  <td className="max-w-xs text-[13px] text-mist">{p.details ?? "—"}</td>
                  <td className="capitalize">{p.status}</td>
                  <td className="whitespace-nowrap text-right">
                    {p.status === "requested" && (
                      <>
                        <ActionButton action={decidePayout.bind(null, p.id, true, "")} confirm="Mark as completed? Only do this after the money/credit has actually been provided." className="btn-quiet btn-sm mr-2">Mark completed</ActionButton>
                        <ActionButton action={decidePayout.bind(null, p.id, false, "")} confirm="Reject? The amount returns to the member’s balance." className="btn-danger btn-sm">Reject</ActionButton>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {payouts.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-mist">No requests yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Recent referrals</h2>
        <div className="card mt-4 overflow-x-auto p-2">
          <table className="table">
            <thead><tr><th>Date</th><th>Referrer</th><th>Referred</th><th>Status</th></tr></thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}><td>{r.created_at.toLocaleDateString("en-GB")}</td><td>{r.referrer}</td><td>{r.referred}</td><td>{r.status.replace("_", " ")}{r.reject_reason && <span className="block text-[12px] text-mist">{r.reject_reason}</span>}</td></tr>
              ))}
              {recent.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-mist">No referrals yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
