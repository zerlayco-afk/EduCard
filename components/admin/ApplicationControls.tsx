"use client";
import { useState, useTransition } from "react";
import { setApplicationStatus } from "@/lib/actions/admin";

const STATUSES = ["new", "contacted", "approved", "rejected"] as const;

export function ApplicationControls({ id, status, note }: { id: string; status: string; note: string | null }) {
  const [s, setS] = useState(status);
  const [n, setN] = useState(note ?? "");
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <select value={s} onChange={(e) => { setS(e.target.value); setSaved(false); }} className="input !py-2 !text-[13.5px]" aria-label="Application status">
        {STATUSES.map((x) => <option key={x} value={x}>{x[0].toUpperCase() + x.slice(1)}</option>)}
      </select>
      <input value={n} onChange={(e) => { setN(e.target.value); setSaved(false); }} placeholder="Internal note" className="input !py-2 !text-[13.5px]" aria-label="Internal note" />
      <button className="btn-quiet btn-sm" disabled={pending} onClick={() => start(async () => { await setApplicationStatus(id, s as (typeof STATUSES)[number], n); setSaved(true); })}>
        {pending ? "Saving…" : saved ? "Saved ✓" : "Save"}
      </button>
    </div>
  );
}
