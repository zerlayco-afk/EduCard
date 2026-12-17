import { TriangleAlert } from "lucide-react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-16">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-[14px] text-mist">Last updated: {updated}</p>
      <p className="mt-6 flex gap-2.5 rounded-xl border border-gold/30 bg-gold/[0.06] p-4 text-[14px] text-gold-light">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        Draft for launch. This document must be reviewed by a qualified lawyer in Azerbaijan, and completed with the operating company’s legal details, before EduCard takes payments.
      </p>
      <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-white/85 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:space-y-1.5">
        {children}
      </div>
    </div>
  );
}
