"use server";
import { z } from "zod";
import { sql } from "@/lib/server/db";
import { ActionError, actionUser, clientIp } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";
import { act, formObject, type FormState } from "./result";
import { revalidatePath } from "next/cache";

const ApplicationSchema = z.object({
  business_name: z.string().trim().min(2, "Enter the business name.").max(120),
  contact_name: z.string().trim().min(2, "Enter the contact person’s name.").max(100),
  phone: z.string().trim().min(7, "Enter a phone number we can call.").max(30).regex(/^[+0-9 ()-]+$/, "Use digits, spaces and + only."),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email or leave it empty.").max(200)]).optional().default(""),
  category: z.string().trim().min(2, "Choose a category.").max(40),
  address: z.string().trim().min(5, "Enter the business address.").max(300),
  web_or_instagram: z.string().trim().max(300).optional().default(""),
  proposed_discount: z.coerce.number({ message: "Enter a discount between 5 and 50%." }).int("Use a whole number.").min(5, "Partner discounts start at 5%.").max(50, "Enter 50% or less."),
  message: z.string().trim().max(1500).optional().default(""),
});

export async function submitPartnerApplication(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const raw = formObject(fd);
    if (raw.company_website) return { ok: true }; // honeypot: bots fill hidden fields
    const v = ApplicationSchema.parse(raw);
    const ip = await clientIp();
    if (!(await rateLimit(`apply:${ip}`, 5, 3600))) throw new ActionError("Too many applications from this network. Please try again later.");
    await sql`
      insert into partner_applications (business_name, contact_name, phone, email, category, address, web_or_instagram, proposed_discount, message, ip)
      values (${v.business_name}, ${v.contact_name}, ${v.phone}, ${v.email || null}, ${v.category}, ${v.address}, ${v.web_or_instagram || null}, ${v.proposed_discount}, ${v.message || null}, ${ip})`;
    return { ok: true, message: `Thank you! We’ve received ${v.business_name}’s application and will contact ${v.contact_name} within 3 working days.` };
  });
}

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters).").max(3000),
});

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const raw = formObject(fd);
    if (raw.company_website) return { ok: true };
    const v = ContactSchema.parse(raw);
    const ip = await clientIp();
    if (!(await rateLimit(`contact:${ip}`, 5, 3600))) throw new ActionError("Too many messages from this network. Please try again later.");
    await sql`insert into contact_messages (name, email, message, ip) values (${v.name}, ${v.email}, ${v.message}, ${ip})`;
    return { ok: true, message: "Thanks for getting in touch. We’ll reply by email soon." };
  });
}

/** Returns the new state, or { error } for the client to show. */
export async function toggleFavourite(partnerId: string): Promise<{ favourite?: boolean; error?: string }> {
  try {
    const user = await actionUser();
    if (!/^[0-9a-f-]{36}$/i.test(partnerId)) return { error: "Unknown partner." };
    const del = await sql`delete from favourites where user_id = ${user.id} and partner_id = ${partnerId} returning partner_id`;
    if (del.length) {
      revalidatePath("/dashboard");
      return { favourite: false };
    }
    await sql`insert into favourites (user_id, partner_id) select ${user.id}, id from partners where id = ${partnerId} and active on conflict do nothing`;
    revalidatePath("/dashboard");
    return { favourite: true };
  } catch (e) {
    if (e instanceof ActionError) return { error: e.message };
    console.error("[favourite]", e);
    return { error: "Couldn’t update favourites. Please try again." };
  }
}
