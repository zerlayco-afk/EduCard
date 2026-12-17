import Link from "next/link";
import { ArrowRight, Share2, ShoppingBag, Wallet } from "lucide-react";
import { GiftIllustration } from "./GiftIllustration";

export function Referral({ reward, price }: { reward: number; price: number }) {
  const flow = [
    { icon: Share2, title: "Share your code", text: "Every member gets a personal referral link and code." },
    { icon: ShoppingBag, title: "Your friend joins", text: `They sign up with your code and buy their EduCard for ${price} AZN.` },
    { icon: Wallet, title: `You earn ${reward} AZN`, text: "Once their payment is confirmed, the reward goes to your balance." },
  ];
  return (
    <section id="referral" className="section" aria-labelledby="ref-title">
      <div className="container-x">
        <div className="card-gold relative overflow-hidden p-8 sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -right-20 -top-20 size-[420px] rounded-full bg-gold/10 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow">Referral programme</p>
              <h2 id="ref-title" className="h-section mt-4">
                Share the savings. <span className="text-gold-grad">Earn rewards.</span>
              </h2>
              <p className="lead mt-4 max-w-xl">
                Invite your friends to EduCard and receive {reward} AZN for every successful referral purchase. Use your rewards toward another EduCard or withdraw them, under the programme terms.
              </p>
              <ol className="mt-8 space-y-4">
                {flow.map(({ icon: I, title, text }, i) => (
                  <li key={title} className="flex gap-4">
                    <span className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-gold/30 bg-navy-950/70">
                      <I className="size-5 text-gold" strokeWidth={1.7} />
                      <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-gold text-[11px] font-bold text-navy-950">{i + 1}</span>
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-[14.5px] text-mist">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/dashboard/referrals" className="btn-gold">
                  Start Referring <ArrowRight className="size-4" />
                </Link>
                <Link href="/referral" className="btn-ghost">How rewards work</Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[380px]">
              <GiftIllustration className="w-full" />
              <div className="absolute left-0 top-6 rotate-[-6deg] rounded-2xl border border-gold/40 bg-navy-950/90 px-5 py-3 text-center shadow-[var(--shadow-gold)] backdrop-blur">
                <p className="font-display text-3xl font-extrabold text-gold-grad">+{reward} AZN</p>
                <p className="text-[12px] text-mist">per successful referral</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
