"use client";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as LMap, Marker, LayerGroup } from "leaflet";
import { LocateFixed, LoaderCircle, MapPin, Navigation, Search, X } from "lucide-react";
import type { MapPoint } from "@/lib/server/partners";
import { directionsUrl } from "@/lib/site";

type Cat = { slug: string; name: string };
const BAKU: [number, number] = [40.3893, 49.8474];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const km = (a: [number, number], b: [number, number]) => {
  const R = 6371, dLat = ((b[0] - a[0]) * Math.PI) / 180, dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export function PartnerMap({ points, categories, variant = "section" }: { points: MapPoint[]; categories: Cat[]; variant?: "section" | "full" }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const meMarker = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [me, setMe] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const catName = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);

  const located = useMemo(() => points.filter((p) => p.lat != null && p.lng != null), [points]);
  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = located.filter(
      (p) => (cat === "all" || p.category === cat) && (!term || `${p.name} ${p.district} ${p.address} ${catName[p.category] ?? ""}`.toLowerCase().includes(term)),
    );
    return me ? [...list].sort((a, b) => km(me, [a.lat!, a.lng!]) - km(me, [b.lat!, b.lng!])) : list;
  }, [located, q, cat, me, catName]);

  // create the map once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current || map.current) return;
      const custom = process.env.NEXT_PUBLIC_MAP_TILE_URL;
      const m = L.map(el.current, { center: BAKU, zoom: 12, scrollWheelZoom: variant === "full", zoomControl: true, attributionControl: true });
      L.tileLayer(custom || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(m);
      if (!custom) el.current.classList.add("dark-tiles");
      layer.current = L.layerGroup().addTo(m);
      map.current = m;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, [variant]);

  // (re)draw markers when the filter changes
  useEffect(() => {
    if (!ready || !map.current || !layer.current) return;
    (async () => {
      const L = (await import("leaflet")).default;
      layer.current!.clearLayers();
      markers.current.clear();
      for (const p of visible) {
        const icon = L.divIcon({
          className: "edu-pin",
          iconSize: [58, 40],
          iconAnchor: [29, 40],
          popupAnchor: [0, -38],
          html: `<div style="display:flex;flex-direction:column;align-items:center">
            <div style="background:linear-gradient(180deg,#f5d18a,#e8b65c);color:#030b18;font:700 13px/1 var(--font-poppins),system-ui;padding:6px 9px;border-radius:999px;box-shadow:0 6px 16px -4px rgba(232,182,92,.6);border:1.5px solid #fff3;white-space:nowrap">−${p.discount}%</div>
            <div style="width:2px;height:10px;background:#e8b65c"></div><div style="width:7px;height:7px;border-radius:50%;background:#e8b65c;box-shadow:0 0 0 4px rgba(232,182,92,.25)"></div></div>`,
        });
        const dist = me ? `<span style="color:#a7b0bf"> · ${km(me, [p.lat!, p.lng!]).toFixed(1)} km away</span>` : "";
        const popup = `
          <div style="min-width:210px">
            ${p.demo ? '<span style="display:inline-block;border:1px dashed #e8b65c99;color:#f5d18a;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-radius:999px;padding:1px 7px;margin-bottom:6px">Demo listing</span>' : ""}
            <div style="color:#e8b65c;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">${esc(catName[p.category] ?? p.category)}</div>
            <div style="font:600 16px/1.3 var(--font-poppins),system-ui;margin-top:2px">${esc(p.name)}</div>
            <div style="color:#a7b0bf;font-size:13px;margin-top:4px">${esc(p.address || p.district)}${dist}</div>
            <div style="margin-top:8px;font-size:13px"><b style="color:#f5d18a;font-size:15px">−${p.discount}%</b> with EduCard</div>
            <div style="display:flex;gap:8px;margin-top:12px">
              <a href="/partners/${encodeURIComponent(p.slug)}" style="flex:1;text-align:center;background:linear-gradient(180deg,#f5d18a,#e8b65c);color:#030b18;font-weight:600;font-size:13px;border-radius:999px;padding:7px 10px;text-decoration:none">Details</a>
              <a href="${directionsUrl(p.lat!, p.lng!)}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;border:1px solid #e8b65c88;color:#fff;font-weight:600;font-size:13px;border-radius:999px;padding:7px 10px;text-decoration:none">Directions</a>
            </div>
          </div>`;
        const mk = L.marker([p.lat!, p.lng!], { icon, title: `${p.name}, ${p.discount}% off`, keyboard: true }).bindPopup(popup);
        mk.addTo(layer.current!);
        markers.current.set(p.slug, mk);
      }
    })();
  }, [visible, ready, me, catName]);

  const focus = (p: MapPoint) => {
    const mk = markers.current.get(p.slug);
    if (!map.current || !mk) return;
    map.current.flyTo([p.lat!, p.lng!], 15, { duration: 0.8 });
    setTimeout(() => mk.openPopup(), 850);
    el.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const locate = () => {
    setGeoError("");
    if (!("geolocation" in navigator)) return setGeoError("Your browser doesn’t support location.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLocating(false);
        const here: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMe(here);
        const L = (await import("leaflet")).default;
        if (!map.current) return;
        meMarker.current?.remove();
        meMarker.current = L.marker(here, {
          icon: L.divIcon({ className: "edu-pin", iconSize: [22, 22], iconAnchor: [11, 11], html: '<div style="width:18px;height:18px;border-radius:50%;background:#4f9cf0;border:3px solid #fff;box-shadow:0 0 0 8px rgba(79,156,240,.25)"></div>' }),
          title: "You are here",
        }).addTo(map.current);
        map.current.flyTo(here, 14, { duration: 0.8 });
      },
      (err) => {
        setLocating(false);
        setGeoError(err.code === err.PERMISSION_DENIED ? "Location permission was declined. You can still browse the map." : "We couldn’t get your location. Please try again.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const full = variant === "full";
  return (
    <div className={`card grid overflow-hidden p-0 ${full ? "lg:grid-cols-[380px_1fr]" : "lg:grid-cols-[340px_1fr]"}`}>
      <div className="flex min-h-0 flex-col border-b border-white/[0.06] lg:border-b-0 lg:border-r">
        <div className="space-y-3 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mist" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search businesses or districts" aria-label="Search partners on the map" className="input !rounded-full !py-2.5 !pl-10" />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-white">
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {[{ slug: "all", name: "All" }, ...categories].map((c) => (
              <button key={c.slug} onClick={() => setCat(c.slug)} aria-pressed={cat === c.slug} className={`chip transition hover:text-white ${cat === c.slug ? "chip-on" : ""}`}>
                {c.name}
              </button>
            ))}
          </div>
          <button onClick={locate} disabled={locating} className="btn-ghost btn-sm w-full">
            {locating ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />} {me ? "Update my location" : "Find partners near me"}
          </button>
          {geoError && <p role="alert" className="text-[13px] text-danger">{geoError}</p>}
        </div>
        <ul className={`min-h-0 flex-1 divide-y divide-white/[0.05] overflow-y-auto border-t border-white/[0.06] ${full ? "max-h-[260px] lg:max-h-none" : "max-h-[240px] lg:max-h-[420px]"}`} aria-label="Partners on the map">
          {visible.length === 0 && <li className="p-6 text-center text-[14px] text-mist">No partners match your search.</li>}
          {visible.map((p) => (
            <li key={p.slug}>
              <button onClick={() => focus(p)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04]">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/10 font-display text-[13px] font-bold text-gold-light">−{p.discount}%</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 truncate font-medium">
                    {p.name} {p.demo && <span className="badge-demo !text-[9px]">Demo</span>}
                  </span>
                  <span className="block truncate text-[12.5px] text-mist">
                    {catName[p.category] ?? p.category} · {p.district}
                    {me && ` · ${km(me, [p.lat!, p.lng!]).toFixed(1)} km`}
                  </span>
                </span>
                <MapPin className="size-4 shrink-0 text-mist" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <div ref={el} className={`w-full ${full ? "h-[60vh] lg:h-[calc(100dvh-220px)] lg:min-h-[560px]" : "h-[420px] lg:h-[560px]"}`} role="region" aria-label="Map of EduCard partners in Baku" />
        {!ready && (
          <div className="absolute inset-0 grid place-items-center bg-navy-900 text-mist">
            <LoaderCircle className="size-6 animate-spin" />
          </div>
        )}
        {located.some((p) => p.demo) && (
          <p className="pointer-events-none absolute left-14 right-3 top-3 z-[500] w-fit rounded-full border border-dashed border-gold/50 bg-navy-950/85 px-3 py-1 text-[12px] text-gold-light backdrop-blur">
            Demonstration locations: real partners appear here as they join
          </p>
        )}
        {!full && (
          <Link href="/map" className="btn-gold btn-sm absolute bottom-4 right-4 z-[500]">
            <Navigation className="size-4" /> Open full map
          </Link>
        )}
      </div>
    </div>
  );
}
