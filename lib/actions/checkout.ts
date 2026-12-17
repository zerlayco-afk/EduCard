"use server";
import { redirect } from "next/navigation";
import { sql } from "@/lib/server/db";
import { ActionError, actionUser } from "@/lib/server/auth";
import { getMembership, isActive } from "@/lib/server/membership";
import { rateLimit } from "@/lib/server/rate-limit";
import { activeProvider } from "@/lib/server/payments";
import { programme, SITE } from "@/lib/site";
import { act, type FormState } from "./result";

/** Creates an order with a server-side price and sends the customer to the provider's hosted payment page. */
export async function startCheckout(_prev: FormState, _fd: FormData): Promise<FormState> {
  return act(async () => {
    const user = await actionUser();
    const provider = activeProvider();
    if (!provider) throw new ActionError("Online card payments are launching soon. We’ll let you know as soon as you can buy your EduCard here.");
    const m = await getMembership(user.id);
    if (isActive(m) && !m!.expires_at) throw new ActionError("You already have an active EduCard. It doesn’t expire, so there’s nothing to renew.");
    if (!(await rateLimit(`checkout:${user.id}`, 10, 3600))) throw new ActionError("Too many payment attempts. Please try again in an hour.");

    const amountMinor = Math.round(programme().priceAzn * 100);
    const [order] = await sql<{ id: string }[]>`
      insert into payment_orders (user_id, provider, amount_minor, currency, test_mode)
      values (${user.id}, ${provider.id}, ${amountMinor}, 'AZN', ${provider.testMode()}) returning id::text as id`;
    let url: string;
    try {
      const r = await provider.createCheckout({
        orderId: order.id, amountMinor, currency: "AZN", description: "EduCard membership", language: "en",
        successUrl: `${SITE.url}/get-card/status?order=${order.id}`,
        errorUrl: `${SITE.url}/get-card/status?order=${order.id}`,
        resultUrl: `${SITE.url}/api/payments/${provider.id}`,
      });
      url = r.redirectUrl;
      if (r.providerRef) await sql`update payment_orders set provider_ref = ${r.providerRef} where id = ${order.id}`;
    } catch (e) {
      console.error("[checkout] provider error", e);
      await sql`update payment_orders set status = 'failed', failure_reason = 'Could not open payment page', updated_at = now() where id = ${order.id}`;
      throw new ActionError("We couldn’t open the payment page. No money was taken. Please try again in a few minutes.");
    }
    redirect(url);
  });
}
