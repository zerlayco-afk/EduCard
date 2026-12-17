import Link from "next/link";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { BakuSkyline } from "@/components/brand/BakuSkyline";
import { EduCardVisual } from "@/components/brand/EduCardVisual";

export function Hero({ price }: { price: number }) {
  return (
    <section className="relative -mt-[76px] overflow-hidden pt-[76px]" aria-labelledby="hero-title">
      {/* skyline backdrop on the right */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[68%]">
        <BakuSkyline className="absolute bottom-0 right-0 h-[72%] w-full opacity-60 lg:h-[92%] lg:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/30 to-transparent lg:from-navy-950 lg:via-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy-950 to-transparent" />
      </div>

      <div className="container-x relative grid items-center gap-12 pb-20 pt-14 lg:min-h-[680px] lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
        <div className="motion-safe:animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-900/70 px-4 py-2 text-[13.5px] text-white/90 backdrop-blur">
            <Sparkles className="size-4 text-gold" /> Azerbaijan’s lifestyle savings card
          </span>
          <h1 id="hero-title" className="mt-6 font-display text-[54px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[76px] lg:text-[88px]">
            <span className="block">Save More.</span>
            <span className="text-gold-grad block pb-2">Live Better.</span>
          </h1>
          <p className="mt-5 max-w-[520px] text-[18px] leading-relaxed text-mist sm:text-[19px]">
            Discover exclusive discounts at your favourite cafés, restaurants, clothing stores, gyms and entertainment venues across Azerbaijan.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/get-card" className="btn-gold btn-lg">
              Get Your Card · {price} AZN <ArrowRight className="size-5" />
            </Link>
            <Link href="/partners" className="btn-ghost btn-lg">
              Explore Partners <ChevronDown className="size-5 -rotate-90" />
            </Link>
          </div>
          <p className="mt-6 text-[13.5px] text-mist-2">One payment of {price} AZN · Free for businesses to join · For students, young professionals and everyone who likes to save</p>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="absolute -inset-10 rounded-full bg-gold/10 blur-3xl" aria-hidden />
          <EduCardVisual className="relative mx-auto w-[86%] lg:-ml-6 lg:w-[80%]" />
          <span className="sr-only">The EduCard membership card</span>
        </div>
      </div>
    </section>
  );
}
