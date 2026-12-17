import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Info, Users } from "lucide-react";
import { ShareReferral } from "@/components/dashboard/ShareReferral";
import { PayoutForm } from "@/components/dashboard/PayoutForm";
import { requireUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { payoutsEnabled, referralHistory, rewardSummary } from "@/lib/server/rewards";
import { azn, programme, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Referrals & rewards" };

const STATUS: Record<string, [string, string]> = {
  signed_up: ["Signed up · not purchased yet", "text-mist"],
  rewarded: ["Purchased · reward earned", "text-success"],
  rejected: ["Not eligible", "text-danger"],
  reversed: ["Refunded · reward cancelled", "text-danger"],
  purchased: ["Purchased", "text-success"],
};

export default async function ReferralsPage() {
  const user = await requireUser("/dashboard/referrals");
  const { rewardAzn, holdDays } = programme();
  const [summary, history, payouts] = await Promise.all([
    rewardSummary(user.id), referralHistory(user.id),
    sql<{ id: string; amount_minor: number; method: string; status: string; created_at: Date }[]>`
      select id, amount_minor, method, status, created_at from payout_requests where user_id = ${user.id} order by created_at desc limit 20`,
  ]);
  const link = `${SITE.url}/get-card?ref=${user.referral_code}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Referrals & rewards</h1>
        <p className="mt-1 text-mist">Earn {rewardAzn} AZN for every friend who buys an EduCard with your code. <Link href="/referral" className="text-gold-light underline underline-offset-2">How it works</Link></p>
      </div>

      <section className="card-gold p-6 sm:p-8" aria-label="Your referral code">
        <ShareReferral code={user.referral_code} link={link} reward={rewardAzn} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Reward balance">
        <div className="card p-5">
          <p className="text-[13px] text-mist">Available</p>
          <p className="mt-1 font-display text-3xl font-bold text-gold-grad">{azn(summary.availableMinor)}</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] text-mist">Pending</p>
          <p className="mt-1 font-display text-3xl font-bold">{azn(summary.pendingMinor)}</p>
          <p className="text-[12px] text-mist-2">Available {holdDays} days after each purchase</p>
        </div>
        <div className="card p-5">
          <p className="text-[13px] text-mist">Under review</p>
          <p className="mt-1 font-display text-3xl font-bold">{azn(summary.heldMinor)}</p>
          <p className="text-[12px] text-mist-2">Checked by our team before release</p>
        </div>
      </section>

      <section className="card p-6 sm:p-7" aria-labelledby="use-title">
        <h2 id="use-title" className="font-display text-xl font-semibold">Use your rewards</h2>
        {!payoutsEnabled() ? (
          <p className="mt-3 flex gap-2.5 text-[14.5px] text-mist"><Info className="mt-0.5 size-4 shrink-0 text-gold" /> Rewards keep adding up in your balance. Using them toward an EduCard or withdrawing them opens once the programme terms are final. We’ll let you know.</p>
        ) : (
          <div className="mt-5 max-w-lg"><PayoutForm availableAzn={summary.availableMinor / 100} holdDays={holdDays} /></div>
        )}
        {payouts.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="table">
              <thead><tr><th>Requested</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.created_at.toLocaleDateString("en-GB")}</td>
                    <td>{p.method === "withdrawal" ? "Withdrawal" : "Toward EduCard"}</td>
                    <td>{azn(p.amount_minor)}</td>
                    <td className="capitalize">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card p-6 sm:p-7" aria-labelledby="hist-title">
        <h2 id="hist-title" className="font-display text-xl font-semibold">Referral history</h2>
        {history.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <Users className="size-9 text-gold" strokeWidth={1.4} />
            <p className="mt-3 text-mist">No referrals yet. Share your link to get started.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table">
              <thead><tr><th>Friend</th><th>Joined</th><th>Status</th><th>Reward</th></tr></thead>
              <tbody>
                {history.map((r) => {
                  const [label, cls] = STATUS[r.status] ?? [r.status, "text-mist"];
                  return (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>{r.created_at.toLocaleDateString("en-GB")}</td>
                      <td className={cls}>{label}</td>
                      <td>
                        {r.amount_minor ? (
                          <span>
                            {azn(r.amount_minor)}{" "}
                            <span className="text-[12.5px] text-mist">
                              {r.reward_status === "available" ? "· available" : r.reward_status === "void" ? "· cancelled" : r.available_at ? <><Clock className="inline size-3" /> from {r.available_at.toLocaleDateString("en-GB")}</> : "· under review"}
                            </span>
                          </span>
                        ) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
