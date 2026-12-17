"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import type { Partner } from "@/lib/server/partners";
import { CategoryArt } from "@/components/ui/CategoryArt";

type Cat = { slug: string; name: string; icon: string };

export function PartnerDirectory({ partners, categories, initialCategory }: { partners: Partner[]; categories: Cat[]; initialCategory: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(categories.some((c) => c.slug === initialCategory) ? initialCategory : "all");
  const [district, setDistrict] = useState("all");
  const [minDiscount, setMinDiscount] = useState(0);
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c])), [categories]);
  const districts = useMemo(() => [...new Set(partners.map((p) => p.district).filter(Boolean))].sort(), [partners]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (cat === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", cat);
    window.history.replaceState(null, "", url);
  }, [cat]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return partners.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (district === "all" || p.district === district) &&
        p.discount_pct >= minDiscount &&
        (!term || `${p.name} ${p.description} ${p.district} ${catMap[p.category]?.name ?? ""}`.toLowerCase().includes(term)),
    );
  }, [partners, q, cat, district, minDiscount, catMap]);

  const filtered = q || cat !== "all" || district !== "all" || minDiscount > 0;
  const reset = () => {
    setQ("");
    setCat("all");
    setDistrict("all");
    setMinDiscount(0);
  };

  return (
    <div>
      <div className="card z-30 space-y-4 p-4 sm:p-5 lg:sticky lg:top-[84px]">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-mist" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search partners, districts or offers" aria-label="Search partners" className="input !pl-11" type="search" />
          </div>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input" aria-label="Filter by location">
            <option value="all">All locations</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={minDiscount} onChange={(e) => setMinDiscount(Number(e.target.value))} className="input" aria-label="Filter by discount">
            <option value={0}>Any discount</option>
            <option value={10}>10% or more</option>
            <option value={12}>12% or more</option>
            <option value={15}>15% or more</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <SlidersHorizontal className="mr-1 size-4 text-mist" aria-hidden />
          {[{ slug: "all", name: "All categories" }, ...categories].map((c) => (
            <button key={c.slug} onClick={() => setCat(c.slug)} aria-pressed={cat === c.slug} className={`chip transition hover:text-white ${cat === c.slug ? "chip-on" : ""}`}>
              {c.name}
            </button>
          ))}
          {filtered && (
            <button onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[13px] text-mist hover:text-white">
              <X className="size-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="mt-6 text-[14px] text-mist" aria-live="polite">
        {list.length} {list.length === 1 ? "partner" : "partners"}
        {filtered ? " match your filters" : ""}
      </p>

      {list.length === 0 ? (
        <div className="card mt-4 flex flex-col items-center px-6 py-16 text-center">
          <Search className="size-9 text-gold" strokeWidth={1.4} />
          <h2 className="mt-4 font-display text-xl font-semibold">{partners.length ? "No partners match these filters" : "Partners are joining soon"}</h2>
          <p className="mt-2 max-w-md text-mist">{partners.length ? "Try another category or location, or clear the filters." : "We’re signing up local businesses now. Check back soon."}</p>
          {partners.length > 0 && <button onClick={reset} className="btn-ghost btn-sm mt-6">Clear filters</button>}
        </div>
      ) : (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.id}>
              <article className="group card relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-gold/30">
                <div className="relative">
                  <CategoryArt slug={p.category} icon={catMap[p.category]?.icon ?? "store"} photo={p.image_url} className="h-40" />
                  {p.is_demo && <span className="badge-demo absolute left-4 top-4">Demo listing</span>}
                  <span className="absolute right-4 top-4 rounded-full bg-gradient-to-b from-gold-light to-gold px-3 py-1 font-display text-[15px] font-bold text-navy-950">−{p.discount_pct}%</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gold">{catMap[p.category]?.name ?? p.category}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold">{p.name}</h2>
                  <p className="mt-2 line-clamp-2 text-[14px] text-mist">{p.description}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-[13px] text-mist-2">
                    <MapPin className="size-3.5" /> {p.district ? `${p.district}, ${p.city}` : p.city}
                  </p>
                  <Link href={`/partners/${p.slug}`} className="mt-auto inline-flex items-center gap-1.5 self-start pt-5 text-[14px] font-semibold text-gold-light transition group-hover:gap-2.5">
                    View Details <ArrowRight className="size-4" />
                    <span className="absolute inset-0" aria-hidden />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
