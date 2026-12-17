import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Lightbulb, Target } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EduCardVisual } from "@/components/brand/EduCardVisual";
import { programme } from "@/lib/site";

export const metadata: Metadata = { title: "About us", description: "What EduCard is, why we built it, and our vision for everyday savings across Azerbaijan." };

export default function AboutPage() {
  const { priceAzn } = programme();
  const blocks = [
    { icon: Lightbulb, title: "What EduCard is", text: `EduCard is a lifestyle savings membership. For a single payment of ${priceAzn} AZN, members unlock exclusive discounts, typically 10–15%, at participating cafés, restaurants, clothing stores, gyms, cinemas and entertainment venues.` },
    { icon: Target, title: "Our mission", text: "To help people save money on the things they already enjoy, while helping local businesses attract new, loyal customers." },
    { icon: Compass, title: "How the platform works", text: "Members find partners on our directory and map, show a live QR code from their EduCard dashboard, and the partner applies the discount. Businesses join for free and get visibility across our website, map and social channels." },
    { icon: HeartHandshake, title: "Why we created EduCard", text: "Going out, staying fit and dressing well add up fast, especially for students and young people starting out. Local businesses, meanwhile, want new customers without expensive advertising. EduCard connects the two with one simple, affordable card." },
  ];
  return (
    <>
      <PageHeader eyebrow="About EduCard" title="Everyday savings," gold="made simple.">
        An Azerbaijani savings platform connecting people with the local businesses they love.
      </PageHeader>
      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {blocks.map(({ icon: I, title, text }) => (
            <div key={title} className="card p-6">
              <I className="size-7 text-gold" strokeWidth={1.5} />
              <h2 className="mt-4 font-display text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-mist">{text}</p>
            </div>
          ))}
        </div>
        <EduCardVisual className="mx-auto w-full max-w-[440px]" />
      </section>
      <section className="container-x pb-20">
        <div className="card-gold p-8 sm:p-12">
          <p className="eyebrow">Our vision for Azerbaijan</p>
          <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">A card in every wallet, a partner on every street.</h2>
          <p className="lead mt-5 max-w-3xl">
            We’re starting in Baku and growing city by city. We want EduCard to be the easiest way for anyone in Azerbaijan to save on daily life, and the most effective way for
            local businesses to welcome new customers. For everyone: school and university students, young professionals and anyone who likes a better price.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/get-card" className="btn-gold">Get your EduCard <ArrowRight className="size-4" /></Link>
            <Link href="/become-a-partner" className="btn-ghost">Partner with us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
