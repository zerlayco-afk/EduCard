import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SandboxButtons } from "@/components/billing/SandboxButtons";
import { requireUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { sandbox } from "@/lib/server/payments/sandbox";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Test payment", robots: { index: false } };

/** TEST MODE: stands in for the bank's hosted payment page. Never available on production deployments. */
export default async function SandboxPayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const user = await requireUser(`/pay/sandbox/${orderId}`);
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || !sandbox.configured()) notFound();
  const [o] = await sql<{ id: string; amount_minor: number; currency: string; status: string }[]>`
    select id::text as id, amount_minor, currency, status from payment_orders where id = ${orderId} and user_id = ${user.id} and provider = 'sandbox'`;
  if (!o) notFound();
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo href={null} /></div>
        <div className="card border-gold/40 p-6 sm:p-8">
          <p className="flex items-center gap-2 rounded-xl bg-gold/12 px-3 py-2 text-[13px] font-semibold text-gold-light"><FlaskConical className="size-4" /> TEST MODE · No real money moves</p>
          <h1 className="mt-5 font-display text-xl font-semibold">Simulated payment page</h1>
          <p className="mt-1 text-[14px] text-mist">In production this step happens on the payment provider’s secure page. Card details are entered there and never reach EduCard.</p>
          <dl className="mt-5 space-y-2 rounded-2xl border border-white/10 p-4 text-[14px]">
            <div className="flex justify-between"><dt className="text-mist">Item</dt><dd>EduCard membership</dd></div>
            <div className="flex justify-between"><dt className="text-mist">Amount</dt><dd className="font-semibold">{(o.amount_minor / 100).toFixed(2)} {o.currency}</dd></div>
            <div className="flex justify-between"><dt className="text-mist">Order</dt><dd className="font-mono text-[12px]">{o.id.slice(0, 8)}</dd></div>
          </dl>
          {o.status === "pending" ? <SandboxButtons orderId={o.id} /> : <p className="mt-5 text-[14px]">This order is {o.status}. <Link href={`/get-card/status?order=${o.id}`} className="text-gold-light underline">See status</Link></p>}
        </div>
      </div>
    </main>
  );
}
