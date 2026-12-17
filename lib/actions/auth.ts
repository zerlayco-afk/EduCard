"use server";
import { redirect } from "next/navigation";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { sql } from "@/lib/server/db";
import { ActionError, clientIp, createSession, destroySession, hashPassword, safeNext, verifyPassword } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";
import { act, formObject, type FormState } from "./result";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);
const RegisterSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(100),
  email,
  phone: z.string().trim().max(30).regex(/^[+0-9 ()-]*$/, "Use digits, spaces and + only.").optional().default(""),
  password: z.string().min(8, "Use at least 8 characters.").max(200),
  ref: z.string().trim().toUpperCase().max(20).optional().default(""),
  terms: z.literal("on", { message: "Please accept the terms to continue." }),
});

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => "EDU" + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export async function register(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const raw = formObject(fd);
    const ip = await clientIp();
    if (!(await rateLimit(`register:${ip}`, 8, 3600))) throw new ActionError("Too many sign-ups from this network. Please try again later.");
    const v = RegisterSchema.parse(raw);
    const [exists] = await sql`select 1 from users where email = ${v.email}`;
    if (exists) return { ok: false, fieldErrors: { email: "An account with this email already exists. Sign in instead." } };

    const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const hash = await hashPassword(v.password);
    const userId = await sql.begin(async (tx) => {
      let id: string | null = null;
      for (let i = 0; i < 5 && !id; i++) {
        const rows = await tx<{ id: string }[]>`
          insert into users (email, password_hash, full_name, phone, role, referral_code, signup_ip)
          values (${v.email}, ${hash}, ${v.full_name}, ${v.phone || null}, ${admins.includes(v.email) ? "admin" : "customer"}, ${newCode()}, ${ip})
          on conflict (referral_code) do nothing returning id`;
        id = rows[0]?.id ?? null;
      }
      if (!id) throw new Error("Could not allocate a referral code");
      if (v.ref) {
        const [referrer] = await tx<{ id: string }[]>`select id from users where referral_code = ${v.ref} and disabled_at is null`;
        if (referrer && referrer.id !== id) {
          await tx`update users set referred_by = ${referrer.id} where id = ${id}`;
          await tx`insert into referrals (referrer_id, referred_id) values (${referrer.id}, ${id})`;
        }
      }
      return id;
    });
    await createSession(userId);
    redirect(safeNext(raw.next, "/dashboard"));
  });
}

const LoginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  return act(async () => {
    const raw = formObject(fd);
    const v = LoginSchema.parse(raw);
    const ip = await clientIp();
    if (!(await rateLimit(`login:${ip}`, 20, 900)) || !(await rateLimit(`login:${v.email}`, 10, 900)))
      throw new ActionError("Too many sign-in attempts. Please wait 15 minutes and try again.");
    const [u] = await sql<{ id: string; password_hash: string; disabled_at: Date | null; role: string }[]>`
      select id, password_hash, disabled_at, role from users where email = ${v.email}`;
    // Same message whether the email exists or not, and always run a hash check to keep timing similar.
    const ok = u ? await verifyPassword(v.password, u.password_hash) : (await hashPassword(v.password), false);
    if (!u || !ok) return { ok: false, message: "Email or password is incorrect." };
    if (u.disabled_at) return { ok: false, message: "This account has been disabled. Please contact us." };
    await createSession(u.id);
    redirect(safeNext(raw.next, u.role === "admin" ? "/admin" : "/dashboard"));
  });
}

export async function logout() {
  await destroySession();
  redirect("/");
}
