"use client";
import { useActionState, useState } from "react";
import { requestPayout } from "@/lib/actions/account";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";

export function PayoutForm({ availableAzn, holdDays }: { availableAzn: number; holdDays: number }) {
  const [state, action] = useActionState(requestPayout, null);
  const [method, setMethod] = useState("membership_credit");
  if (state?.ok) return <FormMessage state={state} />;
  if (availableAzn <= 0) return <p className="text-[14.5px] text-mist">You don’t have an available balance yet. Rewards become available {holdDays} days after your friend’s purchase.</p>;
  return (
    <form action={action} className="space-y-4" noValidate>
      <fieldset>
        <legend className="label">How would you like to use it?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[["membership_credit", "Toward an EduCard", "e.g. a card for a friend or your renewal"], ["withdrawal", "Withdraw", "Paid out after review"]].map(([v, t, d]) => (
            <label key={v} className={`cursor-pointer rounded-xl border p-3 transition ${method === v ? "border-gold/60 bg-gold/10" : "border-white/10 hover:border-white/20"}`}>
              <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="sr-only" />
              <span className="block font-semibold">{t}</span>
              <span className="block text-[12.5px] text-mist">{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field name="amount" label="Amount (AZN)" state={state} type="number" step="0.01" min="0.01" max={availableAzn} defaultValue={availableAzn} required />
      <Field name="details" label={method === "withdrawal" ? "Where should we send it?" : "Notes (optional)"} state={state} placeholder={method === "withdrawal" ? "We’ll confirm the details with you before paying" : "e.g. friend’s email for their card"} required={method === "withdrawal"} />
      <FormMessage state={state} />
      <SubmitButton pendingText="Sending request…">Request</SubmitButton>
    </form>
  );
}
