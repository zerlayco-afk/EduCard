import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { LoginForm } from "@/components/forms/AuthForms";
import { getUser, safeNext } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const next = raw ? safeNext(raw) : "";
  if (await getUser()) redirect(next || "/dashboard");
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-14">
      <div className="card w-full max-w-md p-7 sm:p-9">
        <LogoMark className="h-10 w-auto" />
        <h1 className="mt-5 font-display text-3xl font-bold">Welcome back</h1>
        <p className="mt-1.5 text-mist">Sign in to see your card, favourites and rewards.</p>
        <div className="mt-7"><LoginForm next={next} /></div>
      </div>
    </div>
  );
}
