import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import type { Partner } from "@/lib/server/partners";
import { CategoryArt } from "@/components/ui/CategoryArt";

export function PartnerCard({ p, categoryName, icon, action }: { p: Partner; categoryName: string; icon: string; action?: React.ReactNode }) {
  return (
    <article className="group card relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-gold/30">
      <div className="relative">
        <CategoryArt slug={p.category} icon={icon} photo={p.image_url} className="h-40" />
        <div className="absolute left-4 top-4 flex gap-2">{p.is_demo && <span className="badge-demo">Demo listing</span>}</div>
        <div className="absolute right-4 top-4 rounded-full bg-gradient-to-b from-gold-light to-gold px-3 py-1 font-display text-[15px] font-bold text-navy-950 shadow-[var(--shadow-gold)]">
          −{p.discount_pct}%
        </div>
        {p.logo_url && (
          <div className="absolute -bottom-6 left-5 size-12 overflow-hidden rounded-xl border border-white/15 bg-navy-900">
            <Image src={p.logo_url} alt="" fill sizes="48px" className="object-cover" />
          </div>
        )}
        {action && <div className="absolute bottom-3 right-3 z-10">{action}</div>}
      </div>
      <div className={`flex flex-1 flex-col p-5 ${p.logo_url ? "pt-8" : ""}`}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gold">{categoryName}</p>
        <h3 className="mt-1 font-display text-lg font-semibold">{p.name}</h3>
        <p className="mt-2 flex items-start gap-1.5 text-[13.5px] text-mist">
          <MapPin className="mt-0.5 size-3.5 shrink-0" /> {p.district ? `${p.district}, ${p.city}` : p.city}
        </p>
        <Link href={`/partners/${p.slug}`} className="mt-5 inline-flex items-center gap-1.5 self-start text-[14px] font-semibold text-gold-light transition group-hover:gap-2.5">
          View Details <ArrowRight className="size-4" />
          <span className="absolute inset-0" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
