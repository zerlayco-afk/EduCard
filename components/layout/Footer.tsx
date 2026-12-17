import Link from "next/link";
import { Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { InstagramIcon } from "@/components/brand/Icons";
import { SITE } from "@/lib/site";

const COLS = [
  { title: "EduCard", links: [ { href: "/about", label: "About" }, { href: "/partners", label: "Partners" }, { href: "/map", label: "Partner map" }, { href: "/#benefits", label: "Benefits" } ] },
  { title: "Programme", links: [ { href: "/get-card", label: "Get your card" }, { href: "/referral", label: "Referral programme" }, { href: "/become-a-partner", label: "Become a partner" }, { href: "/dashboard", label: "My account" } ] },
  { title: "Support", links: [ { href: "/contact", label: "Contact" }, { href: "/privacy", label: "Privacy Policy" }, { href: "/terms", label: "Terms and Conditions" } ] },
];

export function Footer() {
  return (
    <footer className="relative mt-10 border-t border-white/[0.06] bg-navy-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 font-display text-lg text-gold-light">Save More. Live Better.</p>
          <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-mist">One affordable membership with exclusive discounts at local businesses across Azerbaijan.</p>
          <div className="mt-6 flex gap-3">
            {SITE.instagramUrl && (
              <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="EduCard on Instagram" className="grid size-10 place-items-center rounded-full border border-white/10 text-mist transition hover:border-gold hover:text-gold">
                <InstagramIcon />
              </a>
            )}
            {SITE.contactEmail ? (
              <a href={`mailto:${SITE.contactEmail}`} aria-label="Email EduCard" className="grid size-10 place-items-center rounded-full border border-white/10 text-mist transition hover:border-gold hover:text-gold">
                <Mail className="size-5" />
              </a>
            ) : (
              <Link href="/contact" aria-label="Contact EduCard" className="grid size-10 place-items-center rounded-full border border-white/10 text-mist transition hover:border-gold hover:text-gold">
                <Mail className="size-5" />
              </Link>
            )}
          </div>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white">{c.title}</h2>
            <ul className="mt-4 space-y-3">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[14.5px] text-mist transition hover:text-gold-light">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-[13px] text-mist-2 sm:flex-row">
          <p>© {new Date().getFullYear()} EduCard. All rights reserved.</p>
          <p>Made in Baku, Azerbaijan</p>
        </div>
      </div>
    </footer>
  );
}
