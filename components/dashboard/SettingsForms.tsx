"use client";
import { useActionState } from "react";
import { changePassword, updateProfile } from "@/lib/actions/account";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field name="email_display" label="Email" value={email} readOnly disabled hint="Contact us to change your email." />
      <Field name="full_name" label="Full name" state={state} defaultValue={name} autoComplete="name" required />
      <Field name="phone" label="Phone" state={state} defaultValue={phone} type="tel" autoComplete="tel" />
      <FormMessage state={state} />
      <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field name="current" label="Current password" state={state} type="password" autoComplete="current-password" required />
      <Field name="password" label="New password" state={state} type="password" autoComplete="new-password" required hint="At least 8 characters." />
      <FormMessage state={state} />
      <SubmitButton pendingText="Updating…" className="btn-ghost">Change password</SubmitButton>
    </form>
  );
}
