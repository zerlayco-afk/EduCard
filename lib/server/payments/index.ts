import "server-only";
import { sql, type Tx } from "../db";
import { activateMembership } from "../membership";
import { programme } from "@/lib/site";
import { epoint } from "./epoint";
import { sandbox } from "./sandbox";
import type { PrepaidProvider, ProviderId } from "./types";

export const PROVIDERS: Record<ProviderId, PrepaidProvider> = { sandbox, epoint };

/** The provider customers can pay with right now, or null when online purchases are switched off. */
export function activeProvider(): PrepaidProvider | null {
  const p = PROVIDERS[(process.env.PAYMENT_PROVIDER ?? "").toLowerCase() as ProviderId];
  return p?.configured() ? p : null;
}

type Order = { id: string; user_id: string; provider: string; amount_minor: number; currency: string; status: string; provider_ref: string | null };

async function logEvent(db: Tx | typeof sql, e: { provider: string; orderId?: string | null; eventKey?: string | null; verified: boolean; outcome: string; detail?: Record<string, unknown> }) {
  const oid = e.orderId && /^[0-9a-f-]{36}$/i.test(e.orderId) ? e.orderId : null; // forged ids aren't uuids
  const rows = await db`
    insert into payment_events (provider, order_id, event_key, verified, outcome, detail)
    values (${e.provider}, ${oid}, ${e.eventKey ?? null}, ${e.verified}, ${e.outcome}, ${db.json((e.detail ?? {}) as never)})
    on conflict (provider, event_key) where verified and event_key is not null do nothing returning id`;
  return rows.length > 0;
}

/**
 * Handles one provider notification: signature first, then the order, amount and currency must match what was
 * stored when the order was created. Duplicates are logged and ignored. Only this path activates a membership.
 */
export async function processNotification(providerId: string, fields: Record<string, string>): Promise<{ status: number; outcome: string }> {
  const provider = PROVIDERS[providerId as ProviderId];
  if (!provider) return { status: 404, outcome: "unknown_provider" };
  const n = provider.verifyNotification(fields);
  if (!n.verified) {
    await logEvent(sql, { provider: providerId, verified: false, outcome: "rejected", detail: { reason: n.reason } });
    return { status: 400, outcome: "rejected" };
  }

  return sql.begin(async (tx) => {
    const [order] = await tx<Order[]>`select id, user_id, provider, amount_minor, currency, status, provider_ref from payment_orders where id::text = ${n.orderId} for update`;
    if (!order || order.provider !== providerId) {
      await logEvent(tx, { provider: providerId, orderId: n.orderId, verified: true, outcome: "rejected", detail: { reason: "unknown order" } });
      return { status: 400, outcome: "unknown_order" };
    }
    if (n.status === "paid" && (n.amountMinor !== order.amount_minor || (n.currency ?? "").toUpperCase() !== order.currency)) {
      await logEvent(tx, { provider: providerId, orderId: order.id, verified: true, outcome: "rejected", detail: { reason: "amount or currency mismatch", got: { amount: n.amountMinor, currency: n.currency } } });
      await tx`update payment_orders set failure_reason = 'Amount or currency mismatch', updated_at = now() where id = ${order.id} and status = 'pending'`;
      return { status: 400, outcome: "mismatch" };
    }
    const fresh = await logEvent(tx, { provider: providerId, orderId: order.id, eventKey: n.eventKey, verified: true, outcome: n.status === "paid" ? "activated" : "failed", detail: { message: n.message, card_mask: n.cardMask } });
    if (!fresh) return { status: 200, outcome: "duplicate" };
    if (order.status !== "pending") return { status: 200, outcome: "already_final" };

    if (n.status === "failed") {
      await tx`update payment_orders set status = 'failed', failure_reason = ${n.message ?? "Declined"}, provider_ref = ${n.eventKey}, updated_at = now() where id = ${order.id}`;
      return { status: 200, outcome: "failed" };
    }

    await tx`update payment_orders set status = 'paid', paid_at = now(), provider_ref = ${n.eventKey}, card_mask = ${n.cardMask}, updated_at = now() where id = ${order.id}`;
    await activateMembership(tx, order.user_id, order.id, programme().validDays);
    await creditReferral(tx, order.user_id, order.id, n.cardMask);
    return { status: 200, outcome: "activated" };
  });
}

/**
 * Referral reward for the referrer of this buyer, on the buyer's first verified purchase only.
 * Fraud guards: one reward per referred customer (unique index), no self-referral (check constraint), disabled
 * referrers get nothing, a daily cap per referrer, and rewards are held for REFERRAL_HOLD_DAYS before they can be
 * used. Suspicious ones (same signup network or same payment card as the referrer) are held for admin review.
 */
async function creditReferral(tx: Tx, buyerId: string, orderId: string, cardMask: string | null) {
  const [ref] = await tx<{ id: string; referrer_id: string; status: string; referrer_disabled: boolean; same_ip: boolean }[]>`
    select r.id, r.referrer_id, r.status, (ru.disabled_at is not null) as referrer_disabled,
           (b.signup_ip is not null and b.signup_ip <> 'unknown' and b.signup_ip = ru.signup_ip) as same_ip
    from referrals r join users ru on ru.id = r.referrer_id join users b on b.id = r.referred_id
    where r.referred_id = ${buyerId} for update of r`;
  if (!ref || ref.status !== "signed_up") return;
  const reject = async (reason: string) =>
    tx`update referrals set status = 'rejected', reject_reason = ${reason}, order_id = ${orderId}, updated_at = now() where id = ${ref.id}`;
  if (ref.referrer_disabled) return reject("Referrer account disabled");

  const { rewardAzn, holdDays, dailyCap } = programme();
  const [{ today }] = await tx<{ today: number }[]>`
    select count(*)::int as today from reward_ledger where user_id = ${ref.referrer_id} and kind = 'referral' and created_at >= date_trunc('day', now())`;
  if (today >= dailyCap) return reject("Daily referral limit reached");

  let sameCard = false;
  if (cardMask) {
    const [c] = await tx<{ n: number }[]>`select count(*)::int as n from payment_orders where user_id = ${ref.referrer_id} and status = 'paid' and card_mask = ${cardMask}`;
    sameCard = c.n > 0;
  }
  const review = ref.same_ip || sameCard;
  const note = review ? `Held for review: ${[ref.same_ip && "same signup network as referrer", sameCard && "same payment card as referrer"].filter(Boolean).join(", ")}` : null;
  await tx`
    insert into reward_ledger (user_id, kind, amount_minor, status, available_at, referral_id, note)
    values (${ref.referrer_id}, 'referral', ${Math.round(rewardAzn * 100)}, 'pending',
            ${review ? null : new Date(Date.now() + holdDays * 86_400_000)}, ${ref.id}, ${note})`;
  await tx`update referrals set status = 'rewarded', order_id = ${orderId}, updated_at = now() where id = ${ref.id}`;
}

/** Moves pending rewards whose hold period has passed to available. Cheap; called before balances are read. */
export async function settleRewards(userId?: string) {
  if (userId) await sql`update reward_ledger set status = 'available' where user_id = ${userId} and status = 'pending' and available_at is not null and available_at <= now()`;
  else await sql`update reward_ledger set status = 'available' where status = 'pending' and available_at is not null and available_at <= now()`;
}

/**
 * Admin refund: asks the provider to return the money (where its API supports it), then revokes the membership the
 * order granted and voids or reverses the referral reward it produced.
 */
export async function refundOrder(orderId: string) {
  const [order] = await sql<Order[]>`select id, user_id, provider, amount_minor, currency, status, provider_ref from payment_orders where id = ${orderId}`;
  if (!order) throw new Error("Order not found.");
  if (order.status !== "paid" || !order.provider_ref) throw new Error("Only paid orders can be refunded.");
  const provider = PROVIDERS[order.provider as ProviderId];
  if (!provider?.refund) throw new Error(`${provider?.label ?? order.provider} refunds aren’t available through the API.`);
  await provider.refund({ providerRef: order.provider_ref, amountMinor: order.amount_minor, currency: order.currency });
  await sql.begin(async (tx) => {
    const upd = await tx`update payment_orders set status = 'refunded', refunded_at = now(), updated_at = now() where id = ${order.id} and status = 'paid' returning id`;
    if (!upd.length) return;
    await tx`update memberships set status = 'revoked', updated_at = now() where user_id = ${order.user_id} and order_id = ${order.id}`;
    const [ref] = await tx<{ id: string }[]>`update referrals set status = 'reversed', updated_at = now() where order_id = ${order.id} and status = 'rewarded' returning id`;
    if (ref) {
      const [row] = await tx<{ id: string; user_id: string; amount_minor: number; status: string }[]>`select id, user_id, amount_minor, status from reward_ledger where referral_id = ${ref.id} and kind = 'referral'`;
      if (row?.status === "pending") await tx`update reward_ledger set status = 'void', note = 'Referred purchase refunded' where id = ${row.id}`;
      else if (row?.status === "available")
        await tx`insert into reward_ledger (user_id, kind, amount_minor, status, referral_id, note) values (${row.user_id}, 'reversal', ${-row.amount_minor}, 'available', null, 'Referred purchase refunded')`;
    }
  });
}

export type { PrepaidProvider, ProviderId } from "./types";
