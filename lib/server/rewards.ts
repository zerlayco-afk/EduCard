import "server-only";
import { sql } from "./db";
import { settleRewards } from "./payments";

export type RewardSummary = { availableMinor: number; pendingMinor: number; heldMinor: number };

export async function rewardSummary(userId: string): Promise<RewardSummary> {
  await settleRewards(userId);
  const [r] = await sql<{ available: number; pending: number; held: number }[]>`
    select coalesce(sum(amount_minor) filter (where status = 'available'), 0)::int as available,
           coalesce(sum(amount_minor) filter (where status = 'pending' and available_at is not null), 0)::int as pending,
           coalesce(sum(amount_minor) filter (where status = 'pending' and available_at is null), 0)::int as held
    from reward_ledger where user_id = ${userId}`;
  return { availableMinor: r.available, pendingMinor: r.pending, heldMinor: r.held };
}

export type ReferralRow = { id: string; name: string; status: string; created_at: Date; reward_status: string | null; available_at: Date | null; amount_minor: number | null };

export async function referralHistory(userId: string) {
  return sql<ReferralRow[]>`
    select r.id, split_part(u.full_name, ' ', 1) || coalesce(' ' || left(nullif(split_part(u.full_name, ' ', 2), ''), 1) || '.', '') as name,
           r.status, r.created_at, l.status as reward_status, l.available_at, l.amount_minor
    from referrals r join users u on u.id = r.referred_id
    left join reward_ledger l on l.referral_id = r.id and l.kind = 'referral'
    where r.referrer_id = ${userId} order by r.created_at desc limit 100`;
}

export const payoutsEnabled = () => process.env.REFERRAL_PAYOUTS_ENABLED === "true";
