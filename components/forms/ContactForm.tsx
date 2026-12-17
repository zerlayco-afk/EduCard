"use client";
import { useActionState } from "react";
import { submitContact } from "@/lib/actions/public";
import { Field, FormMessage, Honeypot, SubmitButton } from "@/components/ui/Form";

export function ContactForm() {
  const [state, action] = useActionState(submitContact, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="card relative grid gap-4 p-6 sm:p-8" noValidate>
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Your name" state={state} required autoComplete="name" />
        <Field name="email" label="Email" state={state} required type="email" autoComplete="email" />
      </div>
      <Field name="message" label="Message" state={state} required>
        <textarea id="f-message" name="message" rows={6} className="input" aria-invalid={state?.fieldErrors?.message ? true : undefined} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingText="Sending…" className="btn-gold justify-self-start">Send message</SubmitButton>
    </form>
  );
}
