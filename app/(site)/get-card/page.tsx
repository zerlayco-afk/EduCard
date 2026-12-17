import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck, Clock, FlaskConical, ShieldCheck } from "lucide-react";
import { EduCardVisual } from "@/components/brand/EduCardVisual";
import { RegisterForm } from "@/components/forms/AuthForms";
import { CheckoutButton } from "@/components/forms/CheckoutButton";
import { getUser } from "@/lib/server/auth";
import { getMembership, isActive } from "@/lib/server/membership";
import { activeProvider } from "@/lib/server/payments";
import { programme } from "@/lib/site";

export const metadata: Metadata = { title: "Get your EduCard", description: "Buy your EduCard membership for 2 AZN and start saving at partners across Baku." };

export default async function GetCardPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const user = await getUser();
  const { priceAzn, rewardAzn, validDays } = programme();
  const membership = user ? await getMembership(user.id) : null;
  const active = isActive(membership);
  const provider = activeProvider();
  const refCode = (ref ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);

  const included = [
    "Your personal digital EduCard with a live QR code",
    "10–15% preferred discounts at every participating partner",
    "Access to the partner directory and interactive map",
    `Your own referral code: earn ${rewardAzn} AZN per friend who joins`,
  ];

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow">EduCard membership</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
            One card. <span className="text-gold-grad">Better prices everywhere.</span>
          </h1>
          <div className="mt-8 flex items-end gap-3">
            <span className="font-display text-6xl font-extrabold text-gold-grad">{priceAzn} AZN</span>
            <span className="pb-2 text-mist">{validDays ? `for ${validDays} days` : "one-time payment"}</span>
          </div>
          <ul className="mt-8 space-y-3">
            {included.map((i) => (
              <li key={i} className="flex gap-3 text-[15.5px]">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-gold" /> {i}
              </li>
            ))}
          </ul>
          <EduCardVisual className="mt-12 hidden w-full max-w-[420px] lg:block" />
        </div>

        <div className="lg:pt-4">
          <div className="card p-6 sm:p-8">
            {!user ? (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-gold font-display font-bold text-navy-950">1</span>
                  <div>
                    <h2 className="font-display text-xl font-semibold">Create your account</h2>
                    <p className="text-[14px] text-mist">Your card is linked to it, so you can show it on any device.</p>
                  </div>
                </div>
                <RegisterForm next="/get-card" refCode={refCode} submitLabel="Continue to payment" compact />
                <p className="mt-5 text-center text-[14px] text-mist">
                  Already have an account? <Link href="/login?next=/get-card" className="font-semibold text-gold-light hover:underline">Sign in</Link>
                </p>
              </>
            ) : active ? (
              <div className="py-6 text-center">
                <CircleCheck className="mx-auto size-12 text-success" />
                <h2 className="mt-4 font-display text-2xl font-semibold">Your EduCard is active</h2>
                <p className="mt-2 text-mist">{membership?.expires_at ? `Valid until ${membership.expires_at.toLocaleDateString("en-GB", { dateStyle: "long" })}.` : "You’re all set to start saving."}</p>
                <Link href="/dashboard" className="btn-gold mt-6">Open my card <ArrowRight className="size-4" /></Link>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-gold font-display font-bold text-navy-950">2</span>
                  <div>
                    <h2 className="font-display text-xl font-semibold">Pay securely</h2>
                    <p className="text-[14px] text-mist">Signed in as {user.email}</p>
                  </div>
                </div>
                <dl className="mb-6 space-y-2 rounded-2xl border border-white/10 p-4 text-[15px]">
                  <div className="flex justify-between"><dt className="text-mist">EduCard membership</dt><dd>{priceAzn} AZN</dd></div>
                  <div className="flex justify-between border-t border-white/10 pt-2 font-semibold"><dt>Total</dt><dd className="text-gold-light">{priceAzn} AZN</dd></div>
                </dl>
                {provider ? (
                  <>
                    {provider.testMode() && (
                      <p className="mb-4 flex items-center gap-2 rounded-xl bg-gold/10 px-3 py-2 text-[13px] font-semibold text-gold-light">
                        <FlaskConical className="size-4" /> Test mode: no real money moves
                      </p>
                    )}
                    <CheckoutButton price={priceAzn} />
                    <p className="mt-4 flex items-start gap-2 text-[13px] text-mist-2">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0" /> You’ll enter your card details on {provider.id === "sandbox" ? "a simulated" : "our payment provider’s"} secure page. EduCard never sees your full card number.
                    </p>
                  </>
                ) : (
                  <div className="rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
                    <p className="flex items-center gap-2 font-semibold text-gold-light"><Clock className="size-5" /> Online payments are launching soon</p>
                    <p className="mt-2 text-[14.5px] text-mist">Your account is ready. As soon as card payments go live, you’ll be able to buy your EduCard right here, and any referral code you used stays linked.</p>
                    <Link href="/partners" className="btn-ghost btn-sm mt-4">Explore partners meanwhile</Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
