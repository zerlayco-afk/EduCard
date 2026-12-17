"use client";
import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { refreshQr } from "@/lib/actions/account";

/** Live membership QR. It is re-issued every minute; partners scan it and see a verification page. */
export function MembershipQr() {
  const [svg, setSvg] = useState("");
  const [left, setLeft] = useState(0);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const r = await refreshQr();
    if (r.error) return setErr(r.error);
    setErr("");
    setSvg(r.svg!);
    setLeft(r.expiresInSec!);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!svg) return;
    const t = setInterval(() => setLeft((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [svg]);
  useEffect(() => {
    if (svg && left === 0) load();
  }, [left, svg, load]);
  useEffect(() => {
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [load]);

  if (err)
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl bg-white/[0.04] p-6 text-center text-[14px] text-danger">
        <div>
          {err}
          <button onClick={load} className="btn-quiet btn-sm mx-auto mt-3"><RefreshCw className="size-4" /> Retry</button>
        </div>
      </div>
    );
  return (
    <div>
      <div className="relative aspect-square w-full rounded-2xl bg-white p-4 shadow-[0_0_50px_-12px_rgba(232,182,92,0.5)]">
        {svg ? <div className="size-full [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} role="img" aria-label="Your membership QR code" /> : <div className="grid size-full place-items-center"><LoaderCircle className="size-8 animate-spin text-navy-900" /></div>}
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div className="h-full bg-gold transition-[width] duration-1000 ease-linear" style={{ width: `${(left / 60) * 100}%` }} />
      </div>
      <p className="mt-2 text-center text-[12.5px] text-mist">Refreshes in {left}s · screenshots won’t work</p>
    </div>
  );
}
