"use client";
import { useActionState } from "react";
import { Lock } from "lucide-react";
import { startCheckout } from "@/lib/actions/checkout";
import { FormMessage, SubmitButton } from "@/components/ui/Form";

export function CheckoutButton({ price, label }: { price: number; label?: string }) {
  const [state, action] = useActionState(startCheckout, null);
  return (
    <form action={action} className="space-y-3">
      <SubmitButton className="btn-gold btn-lg w-full" pendingText="Opening secure payment…">
        <Lock className="size-4" /> {label ?? `Pay ${price} AZN`}
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
