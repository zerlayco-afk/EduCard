import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { sql, type Tx } from "./db";

export type Membership = { card_number: string; status: "active" | "expired" | "revoked"; activated_at: Date; expires_at: Date | null };

export async function getMembership(userId: string): Promise<Membership | null> {
  const [m] = await sql<Membership[]>`select card_number, status, activated_at, expires_at from memberships where user_id = ${userId}`;
  if (!m) return null;
  if (m.status === "active" && m.expires_at && m.expires_at.getTime() < Date.now()) return { ...m, status: "expired" };
  return m;
}

export const isActive = (m: Membership | null) => !!m && m.status === "active" && (!m.expires_at || m.expires_at.getTime() > Date.now());

const cardNumber = () => `EDU ${randomInt(1000, 9999)} ${String(randomInt(0, 9999)).padStart(4, "0")} ${String(randomInt(0, 9999)).padStart(4, "0")}`;

/** Called only from verified payment processing (never from a browser redirect). Extends an existing membership. */
export async function activateMembership(tx: Tx, userId: string, orderId: string, validDays: number | null) {
  const [cur] = await tx<{ expires_at: Date | null; status: string }[]>`select expires_at, status from memberships where user_id = ${userId} for update`;
  if (cur) {
    const base = cur.status === "active" && cur.expires_at && cur.expires_at.getTime() > Date.now() ? cur.expires_at : new Date();
    const expires = validDays ? new Date(base.getTime() + validDays * 86_400_000) : null;
    await tx`update memberships set status = 'active', expires_at = ${expires}, order_id = ${orderId}, updated_at = now() where user_id = ${userId}`;
    return;
  }
  const expires = validDays ? new Date(Date.now() + validDays * 86_400_000) : null;
  for (let i = 0; i < 5; i++) {
    const rows = await tx`insert into memberships (user_id, card_number, expires_at, order_id) values (${userId}, ${cardNumber()}, ${expires}, ${orderId})
                          on conflict (card_number) do nothing returning user_id`;
    if (rows.length) return;
  }
  throw new Error("Could not allocate a card number");
}

// ---------------------------------------------------------------- rotating QR codes
// A QR encodes /verify/<userId>.<window>.<hmac>. It is valid for the current and previous 60-second window only,
// and the verify page re-checks the membership in the database, so a screenshot stops working within ~2 minutes
// and a revoked/expired membership fails immediately.
const WINDOW = 60;
const secret = () => {
  const s = process.env.MEMBERSHIP_QR_SECRET ?? "";
  if (s.length < 16) throw new Error("MEMBERSHIP_QR_SECRET must be set (16+ characters).");
  return s;
};
const mac = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url").slice(0, 22);

export const qrConfigured = () => (process.env.MEMBERSHIP_QR_SECRET ?? "").length >= 16;

export function issueQrToken(userId: string) {
  const w = Math.floor(Date.now() / 1000 / WINDOW);
  const payload = `${userId}.${w}`;
  return { token: `${payload}.${mac(payload)}`, expiresInSec: WINDOW - (Math.floor(Date.now() / 1000) % WINDOW) };
}

export function readQrToken(token: string): { userId: string } | { error: string } {
  const m = /^([0-9a-f-]{36})\.(\d+)\.([A-Za-z0-9_-]{22})$/.exec(token);
  if (!m) return { error: "This code isn’t an EduCard code." };
  const [, userId, w, sig] = m;
  const expected = Buffer.from(mac(`${userId}.${w}`));
  if (expected.length !== sig.length || !timingSafeEqual(expected, Buffer.from(sig))) return { error: "This code isn’t an EduCard code." };
  const now = Math.floor(Date.now() / 1000 / WINDOW);
  if (Number(w) < now - 1 || Number(w) > now) return { error: "This code has expired. Ask the member to show the live code in their dashboard." };
  return { userId };
}
