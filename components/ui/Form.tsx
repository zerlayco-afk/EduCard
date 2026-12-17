"use client";
import { useFormStatus } from "react-dom";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type FS = { ok: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

export function Field({
  name, label, state, hint, className = "", children, ...input
}: { name: string; label: string; state?: FS; hint?: string; className?: string; children?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const err = state?.fieldErrors?.[name];
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label} {input.required && <span className="text-gold" aria-hidden>*</span>}
      </label>
      {children ?? <input id={id} name={name} className="input" aria-invalid={err ? true : undefined} aria-describedby={err ? `${id}-err` : hint ? `${id}-hint` : undefined} {...input} />}
      {err ? <p id={`${id}-err`} className="field-error">{err}</p> : hint ? <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-mist-2">{hint}</p> : null}
    </div>
  );
}

export function SubmitButton({ children, className = "btn-gold", pendingText }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" /> {pendingText ?? "Please wait…"}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormMessage({ state }: { state: FS }) {
  if (!state?.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-[14px] ${state.ok ? "border-success/30 bg-success/10 text-success" : "border-danger/30 bg-danger/10 text-danger"}`}>
      {state.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />}
      {state.message}
    </p>
  );
}

/** Invisible to people; bots that fill every field get a silent "success". */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Company website
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
