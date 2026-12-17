import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { RegisterForm } from "@/components/forms/AuthForms";
import { getUser, safeNext } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Create your account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string; ref?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getUser()) redirect(next);
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-14">
      <div className="card w-full max-w-md p-7 sm:p-9">
        <LogoMark className="h-10 w-auto" />
        <h1 className="mt-5 font-display text-3xl font-bold">Create your account</h1>
        <p className="mt-1.5 text-mist">It takes a minute. You can buy your card right after.</p>
        <div className="mt-7"><RegisterForm next={next} refCode={(sp.ref ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20)} /></div>
      </div>
    </div>
  );
}
