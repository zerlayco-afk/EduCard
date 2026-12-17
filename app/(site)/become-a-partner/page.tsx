import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PartnerApplicationForm } from "@/components/forms/PartnerApplicationForm";
import { PARTNER_PERKS } from "@/components/home/BecomePartner";
import { getCategories } from "@/lib/server/partners";

export const metadata: Metadata = { title: "Become a partner", description: "List your business on EduCard for free and reach new customers across Baku." };

const FAQ = [
  ["How much does it cost?", "Nothing. Partnership is free, with no registration fee and no commission."],
  ["What discount should we offer?", "Most partners offer 10–15%. You choose the discount and any conditions (for example, dine-in only or weekdays)."],
  ["How do we check a customer is a member?", "Members show a live QR code from their EduCard dashboard. Scan it with any phone camera: a page opens confirming whether the membership is active. The code changes every minute, so screenshots don’t work."],
  ["What happens after we apply?", "Our team contacts you within 3 working days to agree the offer, then adds your business to the directory and map."],
  ["Can we change or pause our offer?", "Yes. Contact us any time and we’ll update or pause your listing."],
];

export default async function BecomePartnerPage() {
  const categories = await getCategories();
  return (
    <>
      <PageHeader eyebrow="For businesses" title="Grow your business" gold="with EduCard.">
        Join our growing network of local businesses and introduce your offers to new customers. It’s free.
      </PageHeader>
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-10">
          <ul className="space-y-4">
            {PARTNER_PERKS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-gold" />
                <span><span className="font-semibold">{p.title}.</span> <span className="text-mist">{p.text}</span></span>
              </li>
            ))}
          </ul>
          <div>
            <h2 className="font-display text-xl font-semibold">Questions businesses ask</h2>
            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {q} <span className="text-gold transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-[15px] text-mist">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <div>
          <h2 className="mb-4 font-display text-2xl font-semibold">Partnership application</h2>
          <PartnerApplicationForm categories={categories} />
        </div>
      </section>
    </>
  );
}
