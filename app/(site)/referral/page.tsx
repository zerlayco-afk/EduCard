import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { GiftIllustration } from "@/components/home/GiftIllustration";
import { programme } from "@/lib/site";

export const metadata: Metadata = { title: "Referral programme", description: "Invite friends to EduCard and earn a reward for every successful referral purchase." };

export default function ReferralPage() {
  const { rewardAzn, priceAzn, holdDays, dailyCap } = programme();
  const steps = [
    ["Get your code", "Every EduCard account has a personal referral code and link in the dashboard, under Referrals."],
    ["Share it", "Send your link to friends, or tell them your code to enter when they register."],
    ["They buy an EduCard", `Your friend creates an account with your code and buys their membership for ${priceAzn} AZN.`],
    ["You’re rewarded", `When their payment is confirmed, ${rewardAzn} AZN is added to your reward balance as pending.`],
  ];
  const rules = [
    `One reward of ${rewardAzn} AZN per referred customer, for their first verified EduCard purchase.`,
    "The referral code must be used when your friend creates their account. Codes can’t be added afterwards.",
    "You can’t refer yourself, and accounts created to collect rewards don’t qualify.",
    `Rewards stay pending for ${holdDays} days after the purchase, in case of refunds. If the purchase is refunded, the reward is cancelled.`,
    "Referrals that look unusual (for example, the same payment card or network as the referrer) may be held for a manual review.",
    `At most ${dailyCap} rewards per member per day.`,
    "Available rewards can be put toward another EduCard purchase or withdrawn, under the final programme terms. Requests are reviewed by our team before anything is paid.",
    "EduCard may change or end the programme with notice. Rewards already available stay yours.",
  ];
  return (
    <>
      <PageHeader eyebrow="Referral programme" title="Share the savings." gold="Earn rewards.">
        Invite your friends to EduCard and receive {rewardAzn} AZN for every successful referral purchase.
      </PageHeader>
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-semibold">How it works</h2>
          <ol className="mt-6 space-y-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="card flex gap-5 p-5">
                <span className="font-display text-3xl font-bold text-gold-grad">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-[15px] text-mist">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard/referrals" className="btn-gold">Start Referring <ArrowRight className="size-4" /></Link>
            <Link href="/register" className="btn-ghost">Create an account</Link>
          </div>
        </div>
        <div className="relative">
          <GiftIllustration className="mx-auto w-full max-w-[360px]" />
        </div>
      </section>
      <section className="container-x pb-20">
        <div className="card p-7 sm:p-10">
          <h2 className="flex items-center gap-3 font-display text-2xl font-semibold">
            <ShieldCheck className="size-6 text-gold" /> Programme conditions
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {rules.map((r) => (
              <li key={r} className="flex gap-3 text-[15px] text-white/85">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-gold" /> {r}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] text-mist-2">
            Summary only. The full referral terms are part of our <Link href="/terms" className="underline underline-offset-2 hover:text-white">Terms and Conditions</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
