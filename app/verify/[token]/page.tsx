import type { Metadata } from "next";
import { CircleCheck, CircleX } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { sql } from "@/lib/server/db";
import { readQrToken, qrConfigured } from "@/lib/server/membership";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Verify EduCard", robots: { index: false } };

/** What a partner sees after scanning a member's QR code with their phone camera. */
export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let result: { ok: true; name: string; card: string; until: Date | null } | { ok: false; reason: string };
  if (!qrConfigured()) result = { ok: false, reason: "Verification isn’t configured on this server." };
  else {
    const t = readQrToken(decodeURIComponent(token));
    if ("error" in t) result = { ok: false, reason: t.error };
    else {
      const [m] = await sql<{ full_name: string; card_number: string; status: string; expires_at: Date | null; disabled: boolean }[]>`
        select u.full_name, m.card_number, m.status, m.expires_at, (u.disabled_at is not null) as disabled
        from memberships m join users u on u.id = m.user_id where m.user_id = ${t.userId}`;
      if (!m || m.disabled || m.status !== "active" || (m.expires_at && m.expires_at.getTime() < Date.now())) result = { ok: false, reason: "This person doesn’t have an active EduCard membership." };
      else result = { ok: true, name: m.full_name.split(" ")[0], card: m.card_number, until: m.expires_at };
    }
  }
  const checkedAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Baku" });
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <div className="mb-6 flex justify-center"><Logo href={null} /></div>
        <div className={`card p-8 ${result.ok ? "border-success/50" : "border-danger/50"}`}>
          {result.ok ? (
            <>
              <CircleCheck className="mx-auto size-20 text-success" />
              <h1 className="mt-4 font-display text-3xl font-bold text-success">Active member</h1>
              <p className="mt-4 text-2xl font-semibold">{result.name}</p>
              <p className="mt-1 font-mono tracking-wider text-mist">{result.card}</p>
              {result.until && <p className="mt-2 text-[14px] text-mist">Valid until {result.until.toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>}
              <p className="mt-6 rounded-xl bg-success/10 px-4 py-3 text-[14px] text-success">Apply the EduCard discount.</p>
            </>
          ) : (
            <>
              <CircleX className="mx-auto size-20 text-danger" />
              <h1 className="mt-4 font-display text-3xl font-bold text-danger">Not verified</h1>
              <p className="mt-4 text-mist">{result.reason}</p>
            </>
          )}
          <p className="mt-6 text-[12px] text-mist-2">Checked at {checkedAt} (Baku time)</p>
        </div>
      </div>
    </main>
  );
}
