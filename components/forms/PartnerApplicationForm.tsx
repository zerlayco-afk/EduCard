"use client";
import { useActionState } from "react";
import { CircleCheck } from "lucide-react";
import { submitPartnerApplication } from "@/lib/actions/public";
import { Field, FormMessage, Honeypot, SubmitButton } from "@/components/ui/Form";

export function PartnerApplicationForm({ categories }: { categories: { slug: string; name: string }[] }) {
  const [state, action] = useActionState(submitPartnerApplication, null);
  if (state?.ok)
    return (
      <div className="card flex flex-col items-center p-10 text-center" role="status">
        <span className="grid size-16 place-items-center rounded-full bg-success/15 ring-1 ring-success/40">
          <CircleCheck className="size-8 text-success" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-semibold">Application received</h3>
        <p className="mt-3 max-w-sm text-mist">{state.message ?? "Thank you! We’ll be in touch soon."}</p>
      </div>
    );
  return (
    <form action={action} className="card relative grid gap-4 p-6 sm:grid-cols-2 sm:p-8" noValidate>
      <Honeypot />
      <Field name="business_name" label="Business name" state={state} required autoComplete="organization" className="sm:col-span-2" />
      <Field name="contact_name" label="Contact person’s name" state={state} required autoComplete="name" />
      <Field name="phone" label="Phone number" state={state} required type="tel" autoComplete="tel" placeholder="+994 50 000 00 00" />
      <Field name="category" label="Business category" state={state} required>
        <select id="f-category" name="category" className="input" defaultValue="" aria-invalid={state?.fieldErrors?.category ? true : undefined}>
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          <option value="other">Other</option>
        </select>
      </Field>
      <Field name="proposed_discount" label="Proposed discount (%)" state={state} required type="number" inputMode="numeric" min={5} max={50} placeholder="10–15" hint="Most partners offer 10–15%." />
      <Field name="address" label="Business address" state={state} required autoComplete="street-address" className="sm:col-span-2" />
      <Field name="web_or_instagram" label="Instagram or website" state={state} placeholder="@yourbusiness or https://…" />
      <Field name="email" label="Email (optional)" state={state} type="email" autoComplete="email" />
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <div className="flex flex-col items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-mist-2">Partnership is free. We’ll only use these details to contact you about EduCard.</p>
        <SubmitButton pendingText="Sending…">Become a Partner</SubmitButton>
      </div>
    </form>
  );
}
