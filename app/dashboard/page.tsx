import Link from "next/link";
import { ArrowRight, CircleCheck, Clock, Heart, ShieldCheck, Wallet } from "lucide-react";
import { EduCardVisual } from "@/components/brand/EduCardVisual";
import { MembershipQr } from "@/components/dashboard/MembershipQr";
import { PartnerCard } from "@/components/partners/PartnerCard";
import { requireUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { getMembership, isActive } from "@/lib/server/membership";
import { getCategories, getFeaturedPartners } from "@/lib/server/partners";
import { rewardSummary } from "@/lib/server/rewards";
import { azn, programme } from "@/lib/site";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [m, rewards, partners, categories, [{ favs }]] = await Promise.all([
    getMembership(user.id), rewardSummary(user.id), getFeaturedPartners(3), getCategories(),
    sql<{ favs: number }[]>`select count(*)::int as favs from favourites where user_id = ${user.id}`,
  ]);
  const active = isActive(m);
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const { priceAzn } = programme();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">My EduCard</h1>
        <p className="mt-1 text-mist">Show your live QR code at partners to get your discount.</p>
      </div>

      <section className="card-gold grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr]" aria-label="Membership">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            {active ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-[13px] font-semibold text-success"><CircleCheck className="size-4" /> Active</span>
            ) : m ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/15 px-3 py-1 text-[13px] font-semibold text-danger"><Clock className="size-4" /> {m.status === "revoked" ? "Revoked" : "Expired"}</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-mist"><Clock className="size-4" /> Not activated yet</span>
            )}
            {active && <span className="text-[13.5px] text-mist">{m!.expires_at ? `Valid until ${m!.expires_at.toLocaleDateString("en-GB", { dateStyle: "long" })}` : `Member since ${m!.activated_at.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`}</span>}
          </div>
          <EduCardVisual variant="flat" className="mt-6 max-w-[460px]" holder={user.full_name} number={m?.card_number ?? "EDU •••• •••• ••••"} status={active ? "Member" : "Inactive"} />
        </div>
        <div className="flex flex-col justify-center">
          {active ? (
            <div className="mx-auto w-full max-w-[260px]">
              <MembershipQr />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-navy-950/50 p-6 text-center">
              <ShieldCheck className="mx-auto size-10 text-gold" strokeWidth={1.4} />
              <h2 className="mt-3 font-display text-xl font-semibold">{m ? "Renew your EduCard" : "Activate your EduCard"}</h2>
              <p className="mt-2 text-[14.5px] text-mist">Your QR code appears here once your {priceAzn} AZN payment is confirmed.</p>
              <Link href="/get-card" className="btn-gold mt-5 w-full">Get my card · {priceAzn} AZN</Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2" aria-label="Summary">
        <Link href="/dashboard/referrals" className="card flex items-center gap-4 p-5 transition hover:border-gold/30">
          <span className="grid size-12 place-items-center rounded-2xl bg-gold/10"><Wallet className="size-6 text-gold" /></span>
          <span className="flex-1">
            <span className="block text-[13px] text-mist">Reward balance</span>
            <span className="block font-display text-2xl font-semibold">{azn(rewards.availableMinor)}</span>
            {rewards.pendingMinor + rewards.heldMinor > 0 && <span className="block text-[12.5px] text-mist-2">+ {azn(rewards.pendingMinor + rewards.heldMinor)} pending</span>}
          </span>
          <ArrowRight className="size-5 text-mist" />
        </Link>
        <Link href="/dashboard/favourites" className="card flex items-center gap-4 p-5 transition hover:border-gold/30">
          <span className="grid size-12 place-items-center rounded-2xl bg-gold/10"><Heart className="size-6 text-gold" /></span>
          <span className="flex-1">
            <span className="block text-[13px] text-mist">Favourite places</span>
            <span className="block font-display text-2xl font-semibold">{favs}</span>
          </span>
          <ArrowRight className="size-5 text-mist" />
        </Link>
      </section>

      <section aria-labelledby="offers-title">
        <div className="flex items-end justify-between">
          <h2 id="offers-title" className="font-display text-xl font-semibold">Offers for you</h2>
          <Link href="/dashboard/offers" className="text-[14px] font-semibold text-gold-light hover:underline">All offers</Link>
        </div>
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {partners.map((p) => (
            <li key={p.id}><PartnerCard p={p} categoryName={cat[p.category]?.name ?? p.category} icon={cat[p.category]?.icon ?? "store"} /></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
