"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login, register } from "@/lib/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";

function PasswordField({ state, name = "password", label = "Password", autoComplete, hint }: { state: Parameters<typeof Field>[0]["state"]; name?: string; label?: string; autoComplete: string; hint?: string }) {
  const [show, setShow] = useState(false);
  const err = state?.fieldErrors?.[name];
  return (
    <Field name={name} label={label} state={state} required hint={hint}>
      <div className="relative">
        <input id={`f-${name}`} name={name} type={show ? "text" : "password"} className="input !pr-12" autoComplete={autoComplete} required aria-invalid={err ? true : undefined} />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-mist hover:text-white" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </Field>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <Field name="email" label="Email" state={state} type="email" autoComplete="email" required />
      <PasswordField state={state} autoComplete="current-password" />
      <FormMessage state={state} />
      <SubmitButton className="btn-gold w-full" pendingText="Signing in…">Sign In</SubmitButton>
      <p className="text-center text-[14px] text-mist">
        New to EduCard? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-gold-light hover:underline">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next, refCode, submitLabel = "Create account", compact = false }: { next: string; refCode: string; submitLabel?: string; compact?: boolean }) {
  const [state, action] = useActionState(register, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <Field name="full_name" label="Full name" state={state} autoComplete="name" required />
      <Field name="email" label="Email" state={state} type="email" autoComplete="email" required />
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "space-y-4"}>
        <PasswordField state={state} autoComplete="new-password" hint="At least 8 characters." />
        <Field name="phone" label="Phone (optional)" state={state} type="tel" autoComplete="tel" placeholder="+994 …" />
      </div>
      <Field name="ref" label="Referral code (optional)" state={state} defaultValue={refCode} placeholder="e.g. EDUAB12CD" autoCapitalize="characters" hint={refCode ? "Your friend’s code has been added." : "Got a code from a friend? Enter it now. It can’t be added later."} />
      <label className="flex items-start gap-3 text-[14px] text-mist">
        <input type="checkbox" name="terms" className="mt-1 size-4 accent-[#e8b65c]" required />
        <span>
          I agree to the <Link href="/terms" target="_blank" className="text-gold-light underline underline-offset-2">Terms</Link> and <Link href="/privacy" target="_blank" className="text-gold-light underline underline-offset-2">Privacy Policy</Link>.
        </span>
      </label>
      {state?.fieldErrors?.terms && <p className="field-error">{state.fieldErrors.terms}</p>}
      <FormMessage state={state} />
      <SubmitButton className="btn-gold w-full" pendingText="Creating your account…">{submitLabel}</SubmitButton>
    </form>
  );
}
