"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/server/db";
import { ActionError, actionAdmin } from "@/lib/server/auth";
import { refundOrder } from "@/lib/server/payments";
import { act, formObject, type FormState } from "./result";
import { programme } from "@/lib/site";

const refresh = () => {
  revalidatePath("/", "layout");
};

const optUrl = z.union([z.literal(""), z.string().trim().url("Use a full https:// link.").max(500).refine((u) => u.startsWith("https://"), "Use an https:// link.")]).optional().default("");
const optNum = (min: number, max: number) => z.union([z.literal(""), z.coerce.number().min(min).max(max)]).optional().default("");

const PartnerSchema = z.object({
  id: z.string().optional().default(""),
  name: z.string().trim().min(2, "Enter a name.").max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,80}$/, "Lowercase letters, numbers and dashes only."),
  category: z.string().trim().min(2, "Choose a category."),
  description: z.string().trim().max(2000).optional().default(""),
  discount_pct: z.coerce.number({ message: "Enter a discount." }).int().min(1, "1–100%.").max(100, "1–100%."),
  discount_terms: z.string().trim().max(500).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
  lat: optNum(-90, 90),
  lng: optNum(-180, 180),
  phone: z.string().trim().max(40).optional().default(""),
  website: optUrl,
  instagram: z.string().trim().max(200).optional().default(""),
  image_url: optUrl,
  logo_url: optUrl,
  featured: z.string().optional(),
  active: z.string().optional(),
  is_demo: z.string().optional(),
});

export async function savePartner(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    await actionAdmin();
    const v = PartnerSchema.parse(formObject(fd));
    if ((v.lat === "") !== (v.lng === "")) return { ok: false, fieldErrors: { lat: "Enter both latitude and longitude, or neither." } };
    const row = {
      name: v.name, slug: v.slug, category: v.category, description: v.description, discount_pct: v.discount_pct, discount_terms: v.discount_terms,
      address: v.address, district: v.district, lat: v.lat === "" ? null : v.lat, lng: v.lng === "" ? null : v.lng,
      phone: v.phone || null, website: v.website || null, instagram: v.instagram || null, image_url: v.image_url || null, logo_url: v.logo_url || null,
      featured: v.featured === "on", active: v.active === "on", is_demo: v.is_demo === "on",
    };
    if (v.id) {
      const r = await sql`update partners set ${sql(row)}, updated_at = now() where id = ${v.id} returning id`;
      if (!r.length) throw new ActionError("Partner not found.");
    } else {
      await sql`insert into partners ${sql(row)}`;
    }
    refresh();
    return { ok: true, message: v.id ? "Partner updated." : "Partner added." };
  });
}

export async function deletePartner(id: string) {
  await actionAdmin();
  await sql`delete from partners where id = ${id}`;
  refresh();
}

export async function removeDemoPartners() {
  await actionAdmin();
  await sql`delete from partners where is_demo`;
  refresh();
}

const CategorySchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,40}$/, "Lowercase letters, numbers and dashes only."),
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(200).optional().default(""),
  icon: z.string().trim().max(30).optional().default("store"),
  sort: z.coerce.number().int().min(0).max(999).optional().default(0),
  active: z.string().optional(),
});

export async function saveCategory(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    await actionAdmin();
    const v = CategorySchema.parse(formObject(fd));
    await sql`
      insert into categories (slug, name, description, icon, sort, active) values (${v.slug}, ${v.name}, ${v.description}, ${v.icon}, ${v.sort}, ${v.active === "on"})
      on conflict (slug) do update set name = excluded.name, description = excluded.description, icon = excluded.icon, sort = excluded.sort, active = excluded.active`;
    refresh();
    return { ok: true, message: `Category “${v.name}” saved.` };
  });
}

export async function deleteCategory(slug: string): Promise<{ error?: string }> {
  await actionAdmin();
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from partners where category = ${slug}`;
  if (n > 0) return { error: `${n} partner(s) use this category. Move them first, or deactivate the category instead.` };
  await sql`delete from categories where slug = ${slug}`;
  refresh();
  return {};
}

export async function setApplicationStatus(id: string, status: "new" | "contacted" | "approved" | "rejected", note: string) {
  await actionAdmin();
  await sql`update partner_applications set status = ${status}, admin_note = ${note.slice(0, 1000) || null}, updated_at = now() where id = ${id}`;
  revalidatePath("/admin/applications");
}

export async function setUserDisabled(id: string, disabled: boolean) {
  const me = await actionAdmin();
  if (id === me.id) throw new ActionError("You can’t disable your own account.");
  await sql`update users set disabled_at = ${disabled ? new Date() : null} where id = ${id}`;
  if (disabled) await sql`delete from sessions where user_id = ${id}`;
  revalidatePath("/admin/customers");
}

/** Approve (start the normal hold now) or void a reward that was held for review. */
export async function decideReward(ledgerId: string, approve: boolean) {
  await actionAdmin();
  if (approve) await sql`update reward_ledger set available_at = created_at + make_interval(days => ${programme().holdDays}), note = coalesce(note, '') || ' · approved by admin' where id = ${ledgerId} and status = 'pending' and available_at is null`;
  else await sql`update reward_ledger set status = 'void', note = coalesce(note, '') || ' · rejected by admin' where id = ${ledgerId} and status = 'pending'`;
  revalidatePath("/admin/referrals");
}

/** Record the outcome of a payout the team handled outside the app. Rejecting returns the reserved amount. */
export async function decidePayout(id: string, complete: boolean, note: string) {
  await actionAdmin();
  await sql.begin(async (tx) => {
    const r = await tx`update payout_requests set status = ${complete ? "completed" : "rejected"}, admin_note = ${note.slice(0, 500) || null}, decided_at = now()
                       where id = ${id} and status = 'requested' returning id`;
    if (!r.length) throw new ActionError("This request was already decided.");
    if (!complete) await tx`update reward_ledger set status = 'void', note = 'Request rejected; amount returned' where payout_id = ${id}`;
    else await tx`update reward_ledger set note = 'Completed' where payout_id = ${id}`;
  });
  revalidatePath("/admin/referrals");
}

export async function refund(orderId: string): Promise<{ error?: string }> {
  await actionAdmin();
  try {
    await refundOrder(orderId);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/admin/purchases");
  return {};
}

export async function setContactHandled(id: string) {
  await actionAdmin();
  await sql`update contact_messages set handled = true where id = ${id}`;
  revalidatePath("/admin");
}
