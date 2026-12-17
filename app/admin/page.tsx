import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { DailyBars } from "@/components/admin/DailyBars";
import { ActionButton } from "@/components/admin/ActionButton";
import { setContactHandled } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";
import { qrConfigured } from "@/lib/server/membership";
import { activeProvider, PROVIDERS } from "@/lib/server/payments";
import { azn } from "@/lib/site";

export default async function AdminOverview() {
  await requireAdmin();
  const [[k], signups, paid, messages] = await Promise.all([
    sql<{ users: number; members: number; revenue: number; test_revenue: number; partners: number; demo: number; apps: number; held: number; payouts: number }[]>`
      select (select count(*) from users)::int as users,
             (select count(*) from memberships where status = 'active' and (expires_at is null or expires_at > now()))::int as members,
             (select coalesce(sum(amount_minor), 0) from payment_orders where status = 'paid' and not test_mode)::int as revenue,
             (select coalesce(sum(amount_minor), 0) from payment_orders where status = 'paid' and test_mode)::int as test_revenue,
             (select count(*) from partners where active and not is_demo)::int as partners,
             (select count(*) from partners where is_demo)::int as demo,
             (select count(*) from partner_applications where status = 'new')::int as apps,
             (select count(*) from reward_ledger where status = 'pending' and available_at is null)::int as held,
             (select count(*) from payout_requests where status = 'requested')::int as payouts`,
    sql<{ day: string; n: number }[]>`
      select d::date::text as day, count(u.id)::int as n from generate_series(current_date - 13, current_date, '1 day') d
      left join users u on u.created_at::date = d::date group by d order by d`,
    sql<{ day: string; n: number }[]>`
      select d::date::text as day, count(o.id)::int as n from generate_series(current_date - 13, current_date, '1 day') d
      left join payment_orders o on o.paid_at::date = d::date and o.status = 'paid' group by d order by d`,
    sql<{ id: string; name: string; email: string; message: string; created_at: Date }[]>`
      select id, name, email, message, created_at from contact_messages where not handled order by created_at desc limit 10`,
  ]);
  const provider = activeProvider();
  const envProvider = (process.env.PAYMENT_PROVIDER ?? "").toLowerCase();
  const tiles = [
    { label: "Registered customers", value: k.users, href: "/admin/customers" },
    { label: "Active memberships", value: k.members, href: "/admin/customers" },
    { label: "Revenue (real payments)", value: azn(k.revenue), href: "/admin/purchases", sub: k.test_revenue ? `${azn(k.test_revenue)} in test mode, not counted` : undefined },
    { label: "Live partners", value: k.partners, href: "/admin/partners", sub: k.demo ? `+ ${k.demo} demo listings` : undefined },
  ];
  const todo = [
    k.apps && { text: `${k.apps} new partner application(s)`, href: "/admin/applications" },
    k.held && { text: `${k.held} referral reward(s) held for review`, href: "/admin/referrals" },
    k.payouts && { text: `${k.payouts} reward request(s) to process`, href: "/admin/referrals" },
  ].filter(Boolean) as { text: string; href: string }[];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold">Overview</h1>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key figures">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card p-5 transition hover:border-gold/30">
            <p className="text-[13px] text-mist">{t.label}</p>
            <p className="mt-1 font-display text-3xl font-bold">{t.value}</p>
            {t.sub && <p className="mt-1 text-[12px] text-mist-2">{t.sub}</p>}
          </Link>
        ))}
      </section>

      {todo.length > 0 && (
        <section className="card-gold p-5" aria-label="Needs attention">
          <ul className="space-y-2">
            {todo.map((t) => (
              <li key={t.text}><Link href={t.href} className="flex items-center gap-2 text-gold-light hover:underline"><CircleAlert className="size-4" /> {t.text}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-4 xl:grid-cols-2" aria-label="Activity">
        <DailyBars title="New sign-ups" data={signups} />
        <DailyBars title="Paid memberships" data={paid} />
      </section>

      <section className="card p-6" aria-labelledby="sys-title">
        <h2 id="sys-title" className="font-display text-xl font-semibold">Integrations</h2>
        <ul className="mt-4 space-y-3 text-[14.5px]">
          <li className="flex gap-2.5">
            {provider ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" />}
            <span>
              <b>Payments:</b>{" "}
              {provider ? `${provider.label}${provider.testMode() && provider.id !== "sandbox" ? " (test credentials)" : ""}` : envProvider && PROVIDERS[envProvider as keyof typeof PROVIDERS] ? PROVIDERS[envProvider as keyof typeof PROVIDERS].status() : "Off. Customers see “launching soon”. See docs/PAYMENTS.md."}
            </span>
          </li>
          <li className="flex gap-2.5">
            {qrConfigured() ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" />}
            <span><b>QR verification:</b> {qrConfigured() ? "Configured." : "Set MEMBERSHIP_QR_SECRET to enable member QR codes."}</span>
          </li>
          <li className="flex gap-2.5">
            {process.env.REFERRAL_PAYOUTS_ENABLED === "true" ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" />}
            <span><b>Reward requests:</b> {process.env.REFERRAL_PAYOUTS_ENABLED === "true" ? "Open to members." : "Closed until REFERRAL_PAYOUTS_ENABLED=true (after the programme terms are final)."}</span>
          </li>
        </ul>
      </section>

      <section className="card p-6" aria-labelledby="msg-title">
        <h2 id="msg-title" className="font-display text-xl font-semibold">Contact messages</h2>
        {messages.length === 0 ? (
          <p className="mt-3 text-mist">No unread messages.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.06]">
            {messages.map((m) => (
              <li key={m.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:justify-between">
                <div>
                  <p className="font-semibold">{m.name} <a href={`mailto:${m.email}`} className="font-normal text-gold-light">{m.email}</a></p>
                  <p className="mt-1 whitespace-pre-line text-[14.5px] text-mist">{m.message}</p>
                  <p className="mt-1 text-[12px] text-mist-2">{m.created_at.toLocaleString("en-GB")}</p>
                </div>
                <ActionButton action={setContactHandled.bind(null, m.id)}>Mark handled</ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
