import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { AutoRefresh } from "@/components/billing/AutoRefresh";
import { requireUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const metadata: Metadata = { title: "Payment status", robots: { index: false } };
export const dynamic = "force-dynamic";

/** The browser lands here after the payment page. It only reads the status the provider's signed notification set. */
export default async function StatusPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const user = await requireUser(`/get-card/status?order=${order ?? ""}`);
  if (!order || !/^[0-9a-f-]{36}$/i.test(order)) notFound();
  const [o] = await sql<{ status: string; failure_reason: string | null; amount_minor: number; test_mode: boolean }[]>`
    select status, failure_reason, amount_minor, test_mode from payment_orders where id = ${order} and user_id = ${user.id}`;
  if (!o) notFound();

  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16">
      <div className="card w-full max-w-lg p-8 text-center sm:p-10">
        {o.status === "paid" ? (
          <>
            <CircleCheck className="mx-auto size-14 text-success" />
            <h1 className="mt-5 font-display text-3xl font-bold">Welcome to EduCard!</h1>
            <p className="mt-3 text-mist">Your payment is confirmed and your membership is active{o.test_mode ? " (test mode)" : ""}. Your digital card is ready.</p>
            <Link href="/dashboard" className="btn-gold mt-8">Open my EduCard</Link>
          </>
        ) : o.status === "pending" ? (
          <>
            <AutoRefresh />
            <LoaderCircle className="mx-auto size-12 animate-spin text-gold" />
            <h1 className="mt-5 font-display text-2xl font-bold">Confirming your payment…</h1>
            <p className="mt-3 text-mist">We’re waiting for the payment provider’s confirmation. This page updates automatically. If you closed the payment page without paying, nothing was charged.</p>
            <Link href="/get-card" className="btn-ghost btn-sm mt-8">Back</Link>
          </>
        ) : (
          <>
            <CircleX className="mx-auto size-14 text-danger" />
            <h1 className="mt-5 font-display text-2xl font-bold">The payment didn’t go through</h1>
            <p className="mt-3 text-mist">{o.failure_reason ? `${o.failure_reason}. ` : ""}No money was taken for this attempt.</p>
            <Link href="/get-card" className="btn-gold mt-8">Try again</Link>
          </>
        )}
      </div>
    </div>
  );
}
