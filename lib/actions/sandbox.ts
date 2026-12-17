"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { sql } from "@/lib/server/db";
import { actionUser, ActionError } from "@/lib/server/auth";
import { processNotification } from "@/lib/server/payments";
import { sandbox, sandboxSecret } from "@/lib/server/payments/sandbox";
import { encodeData, sign } from "@/lib/server/payments/signing";

/** TEST MODE ONLY: builds the same signed notification a bank would send and runs it through the real verification. */
export async function simulatePayment(orderId: string, outcome: "success" | "declined") {
  const user = await actionUser();
  if (!sandbox.configured()) throw new ActionError("Test mode is off.");
  const [o] = await sql<{ amount_minor: number; currency: string }[]>`
    select amount_minor, currency from payment_orders where id = ${orderId} and user_id = ${user.id} and provider = 'sandbox' and status = 'pending'`;
  if (!o) throw new ActionError("This test order is no longer pending.");
  const data = encodeData({
    order_id: orderId, transaction: `sbx_${randomBytes(8).toString("hex")}`, status: outcome === "success" ? "success" : "failed",
    amount: (o.amount_minor / 100).toFixed(2), currency: o.currency, card_mask: "4169********0000",
    message: outcome === "success" ? "Approved (test)" : "Declined (test card)",
  });
  await processNotification("sandbox", { data, signature: sign(data, sandboxSecret()) });
  redirect(`/get-card/status?order=${orderId}`);
}
