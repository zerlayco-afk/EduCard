import { CircleCheck } from "lucide-react";
import type { Category } from "@/lib/server/partners";
import { PartnerApplicationForm } from "@/components/forms/PartnerApplicationForm";

export const PARTNER_PERKS = [
  { title: "Free partnership", text: "No registration fee and no commission to join." },
  { title: "Additional visibility", text: "Your offer in front of an engaged, growing audience." },
  { title: "New customers", text: "Members choose partners first when they go out." },
  { title: "Social media promotion", text: "We feature partners across EduCard’s channels." },
  { title: "Directory & map listing", text: "Your business on our partner directory and interactive map." },
];

export function BecomePartner({ categories }: { categories: Category[] }) {
  return (
    <section id="become-a-partner" className="section" aria-labelledby="bp-title">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="eyebrow">For businesses</p>
          <h2 id="bp-title" className="h-section mt-4">
            Grow your business <span className="text-gold-grad">with EduCard.</span>
          </h2>
          <p className="lead mt-4">Join our growing network of local businesses and introduce your offers to new customers.</p>
          <ul className="mt-8 space-y-4">
            {PARTNER_PERKS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-gold" />
                <span>
                  <span className="font-semibold">{p.title}.</span> <span className="text-mist">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <PartnerApplicationForm categories={categories} />
      </div>
    </section>
  );
}
