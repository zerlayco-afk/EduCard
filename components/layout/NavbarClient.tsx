"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, LayoutDashboard, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { NAV } from "@/lib/site";

export function NavbarClient({ user }: { user: { name: string; admin: boolean } | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onHash = () => setHash(window.location.hash);
    onScroll();
    onHash();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => {
    if (href.includes("#")) return path === "/" && hash === href.slice(1);
    if (href === "/") return path === "/" && !hash;
    return path === href || path.startsWith(href + "/");
  };
  const account = user ? (user.admin ? "/admin" : "/dashboard") : "/login";

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled || open ? "border-b border-white/[0.06] bg-navy-950/85 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="container-x flex h-[76px] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => n.href.includes("#") && setHash(n.href.slice(1))}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className="relative block rounded-lg px-3.5 py-2 text-[14.5px] text-white/80 transition hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-gold after:absolute after:inset-x-3.5 after:-bottom-[3px] after:h-[2px] after:scale-x-0 after:rounded-full after:bg-gold after:transition aria-[current=page]:after:scale-x-100"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href={account} className="btn-quiet btn-sm">
            {user ? (
              <>
                <LayoutDashboard className="size-4" /> {user.admin ? "Admin" : "My EduCard"}
              </>
            ) : (
              "Sign In"
            )}
          </Link>
          <Link href="/get-card" className="btn-gold btn-sm">
            Get Your Card <ArrowRight className="size-4" />
          </Link>
        </div>
        <button className="btn-quiet btn-sm !px-3 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="container-x h-[calc(100dvh-76px)] overflow-y-auto pb-10 lg:hidden">
          <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className="flex items-center justify-between py-4 font-display text-lg">
                  {n.label} <ArrowRight className="size-4 text-gold" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <Link href="/get-card" className="btn-gold btn-lg">Get Your Card</Link>
            <Link href={account} className="btn-ghost btn-lg">{user ? (user.admin ? "Admin" : "My EduCard") : "Sign In"}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
