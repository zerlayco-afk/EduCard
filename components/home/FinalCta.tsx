import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EduCardVisual } from "@/components/brand/EduCardVisual";

export function FinalCta({ price }: { price: number }) {
  return (
    <section className="section pt-6" aria-labelledby="cta-title">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[28px] border border-gold/30 bg-[radial-gradient(120%_120%_at_0%_0%,#1d3660_0%,#0a1a30_45%,#030b18_100%)] px-8 py-14 sm:px-14">
          <div className="pointer-events-none absolute -bottom-24 right-10 size-80 rounded-full bg-gold/15 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 id="cta-title" className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                Your everyday savings <span className="text-gold-grad">start here.</span>
              </h2>
              <p className="lead mt-4">One membership. More opportunities. Better savings.</p>
              <Link href="/get-card" className="btn-gold btn-lg mt-8">
                Get Your EduCard · {price} AZN <ArrowRight className="size-5" />
              </Link>
            </div>
            <EduCardVisual className="mx-auto hidden w-full max-w-[380px] lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
