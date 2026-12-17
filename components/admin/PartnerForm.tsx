"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { savePartner } from "@/lib/actions/admin";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";
import type { Partner } from "@/lib/server/partners";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[ə]/g, "e").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export function PartnerForm({ partner, categories }: { partner?: Partner; categories: { slug: string; name: string }[] }) {
  const [state, action] = useActionState(savePartner, null);
  const [slug, setSlug] = useState(partner?.slug ?? "");
  const [touched, setTouched] = useState(Boolean(partner));
  const p = partner;
  return (
    <form action={action} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8" noValidate>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <Field name="name" label="Business name" state={state} defaultValue={p?.name} required onChange={(e) => !touched && setSlug(slugify(e.target.value))} />
      <Field name="slug" label="URL slug" state={state} value={slug} onChange={(e) => { setTouched(true); setSlug(e.target.value); }} required hint={`/partners/${slug || "…"}`} />
      <Field name="category" label="Category" state={state} required>
        <select id="f-category" name="category" className="input" defaultValue={p?.category ?? ""}>
          <option value="" disabled>Choose…</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </Field>
      <Field name="discount_pct" label="Discount (%)" state={state} type="number" min={1} max={100} defaultValue={p?.discount_pct} required />
      <Field name="description" label="Description" state={state} className="sm:col-span-2">
        <textarea id="f-description" name="description" rows={3} className="input" defaultValue={p?.description} />
      </Field>
      <Field name="discount_terms" label="Discount terms" state={state} defaultValue={p?.discount_terms} className="sm:col-span-2" placeholder="e.g. Dine-in only, not with other offers" />
      <Field name="address" label="Address" state={state} defaultValue={p?.address} className="sm:col-span-2" />
      <Field name="district" label="District" state={state} defaultValue={p?.district} placeholder="e.g. Nasimi" />
      <Field name="phone" label="Phone" state={state} defaultValue={p?.phone ?? ""} />
      <Field name="lat" label="Latitude" state={state} defaultValue={p?.lat ?? ""} inputMode="decimal" hint="Right-click the place in any map app to copy coordinates." />
      <Field name="lng" label="Longitude" state={state} defaultValue={p?.lng ?? ""} inputMode="decimal" />
      <Field name="website" label="Website" state={state} defaultValue={p?.website ?? ""} placeholder="https://…" />
      <Field name="instagram" label="Instagram" state={state} defaultValue={p?.instagram ?? ""} placeholder="@handle" />
      <Field name="image_url" label="Photo URL" state={state} defaultValue={p?.image_url ?? ""} placeholder="https://…" hint="Wide photo of the venue. Leave empty for category artwork." />
      <Field name="logo_url" label="Logo URL" state={state} defaultValue={p?.logo_url ?? ""} placeholder="https://…" />
      <div className="flex flex-wrap gap-6 sm:col-span-2">
        {[["active", "Active (visible on the site)", p ? p.active : true], ["featured", "Featured on the homepage", p?.featured ?? false], ["is_demo", "Demo listing (not a real partner)", p?.is_demo ?? false]].map(([n, l, d]) => (
          <label key={n as string} className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" name={n as string} defaultChecked={d as boolean} className="size-4 accent-[#e8b65c]" /> {l as string}
          </label>
        ))}
      </div>
      <div className="sm:col-span-2"><FormMessage state={state} /></div>
      <div className="flex gap-3 sm:col-span-2">
        <SubmitButton pendingText="Saving…">{p ? "Save changes" : "Add partner"}</SubmitButton>
        <Link href="/admin/partners" className="btn-quiet">Back to list</Link>
      </div>
    </form>
  );
}
