import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Store } from "lucide-react";
import { InstagramIcon } from "@/components/brand/Icons";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with the EduCard team." };

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="We’d love to" gold="hear from you.">Questions about your card, the referral programme or partnerships? Send us a message.</PageHeader>
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />
        <aside className="space-y-4">
          {SITE.contactEmail && (
            <a href={`mailto:${SITE.contactEmail}`} className="card flex items-center gap-4 p-5 transition hover:border-gold/30">
              <Mail className="size-6 text-gold" /> <span><span className="block text-[13px] text-mist">Email</span>{SITE.contactEmail}</span>
            </a>
          )}
          {SITE.instagramUrl && (
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:border-gold/30">
              <InstagramIcon className="size-6 text-gold" /> <span><span className="block text-[13px] text-mist">Instagram</span>Follow EduCard</span>
            </a>
          )}
          <Link href="/become-a-partner" className="card flex items-center gap-4 p-5 transition hover:border-gold/30">
            <Store className="size-6 text-gold" /> <span><span className="block text-[13px] text-mist">Own a business?</span>Apply to become a partner</span>
          </Link>
        </aside>
      </section>
    </>
  );
}
