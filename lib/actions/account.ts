"use server";
import { revalidatePath } from "next/cache";
import QRCode from "qrcode";
import { z } from "zod";
import { sql } from "@/lib/server/db";
import { ActionError, actionUser, hashPassword, verifyPassword, sha256 } from "@/lib/server/auth";
import { getMembership, isActive, issueQrToken, qrConfigured } from "@/lib/server/membership";
import { payoutsEnabled, rewardSummary } from "@/lib/server/rewards";
import { SITE } from "@/lib/site";
import { act, formObject, type FormState } from "./result";
import { cookies } from "next/headers";

/** A fresh, short-lived membership QR (SVG markup) for the signed-in member. */
export async function refreshQr(): Promise<{ svg?: string; expiresInSec?: number; error?: string }> {
  try {
    const user = await actionUser();
    if (!qrConfigured()) return { error: "QR verification isn’t configured yet (MEMBERSHIP_QR_SECRET)." };
    if (!isActive(await getMembership(user.id))) return { error: "Your membership isn’t active." };
    const { token, expiresInSec } = issueQrToken(user.id);
    const svg = await QRCode.toString(`${SITE.url}/verify/${token}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#071426", light: "#ffffff" } });
    return { svg, expiresInSec };
  } catch (e) {
    if (e instanceof ActionError) return { error: e.message };
    console.error("[qr]", e);
    return { error: "Couldn’t load your code. Please refresh." };
  }
}

const ProfileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: z.string().trim().max(30).regex(/^[+0-9 ()-]*$/, "Use digits, spaces and + only.").optional().default(""),
});

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const user = await actionUser();
    const v = ProfileSchema.parse(formObject(fd));
    await sql`update users set full_name = ${v.full_name}, phone = ${v.phone || null} where id = ${user.id}`;
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: "Profile saved." };
  });
}

const PasswordSchema = z.object({
  current: z.string().min(1, "Enter your current password."),
  password: z.string().min(8, "Use at least 8 characters.").max(200),
});

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const user = await actionUser();
    const v = PasswordSchema.parse(formObject(fd));
    const [u] = await sql<{ password_hash: string }[]>`select password_hash from users where id = ${user.id}`;
    if (!(await verifyPassword(v.current, u.password_hash))) return { ok: false, fieldErrors: { current: "That isn’t your current password." } };
    const token = (await cookies()).get("educard_session")?.value ?? "";
    await sql`update users set password_hash = ${await hashPassword(v.password)} where id = ${user.id}`;
    // Sign out every other device.
    await sql`delete from sessions where user_id = ${user.id} and id <> ${sha256(token)}`;
    return { ok: true, message: "Password changed. Other devices have been signed out." };
  });
}

const PayoutSchema = z.object({
  method: z.enum(["membership_credit", "withdrawal"], { message: "Choose how you’d like to use your reward." }),
  amount: z.coerce.number({ message: "Enter an amount." }).positive("Enter an amount above 0.").max(10000),
  details: z.string().trim().max(300).optional().default(""),
});

/** Reserves the amount from the available balance. An admin completes it manually; nothing is paid automatically. */
export async function requestPayout(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const user = await actionUser();
    if (!payoutsEnabled()) throw new ActionError("Reward payouts open once the programme terms are final.");
    const v = PayoutSchema.parse(formObject(fd));
    if (v.method === "withdrawal" && v.details.length < 5) return { ok: false, fieldErrors: { details: "Tell us where to send it (e.g. the card or account you’ll confirm with our team)." } };
    const minor = Math.round(v.amount * 100);
    await rewardSummary(user.id); // settle first
    await sql.begin(async (tx) => {
      await tx`select id from users where id = ${user.id} for update`; // one request at a time per user
      const [{ bal }] = await tx<{ bal: number }[]>`select coalesce(sum(amount_minor), 0)::int as bal from reward_ledger where user_id = ${user.id} and status = 'available'`;
      if (minor > bal) throw new ActionError("That’s more than your available balance.");
      const [p] = await tx<{ id: string }[]>`insert into payout_requests (user_id, amount_minor, method, details) values (${user.id}, ${minor}, ${v.method}, ${v.details || null}) returning id`;
      await tx`insert into reward_ledger (user_id, kind, amount_minor, status, payout_id, note) values (${user.id}, 'payout', ${-minor}, 'available', ${p.id}, 'Reserved for your request')`;
    });
    revalidatePath("/dashboard/referrals");
    return { ok: true, message: "Request received. Our team will review it and contact you. It shows as “Requested” until it’s completed." };
  });
}
