"use client";
import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";

/** Runs a bound server action, with optional confirmation and inline error display. */
export function ActionButton({ action, children, confirm, className = "btn-quiet btn-sm" }: { action: () => Promise<unknown>; children: React.ReactNode; confirm?: string; className?: string }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        className={className}
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setErr("");
          start(async () => {
            try {
              const r = (await action()) as { error?: string } | undefined;
              if (r?.error) setErr(r.error);
            } catch (e) {
              setErr((e as Error).message || "Something went wrong.");
            }
          });
        }}
      >
        {pending && <LoaderCircle className="size-3.5 animate-spin" />} {children}
      </button>
      {err && <span role="alert" className="mt-1 max-w-xs text-[12px] text-danger">{err}</span>}
    </span>
  );
}
