import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { PasswordForm, ProfileForm } from "@/components/dashboard/SettingsForms";
import { logout } from "@/lib/actions/auth";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser("/dashboard/settings");
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold">Account settings</h1>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6 sm:p-7" aria-labelledby="p-title">
          <h2 id="p-title" className="mb-5 font-display text-xl font-semibold">Profile</h2>
          <ProfileForm name={user.full_name} phone={user.phone ?? ""} email={user.email} />
        </section>
        <section className="card p-6 sm:p-7" aria-labelledby="pw-title">
          <h2 id="pw-title" className="mb-5 font-display text-xl font-semibold">Password</h2>
          <PasswordForm />
        </section>
      </div>
      <form action={logout}>
        <button className="btn-quiet"><LogOut className="size-4" /> Sign out</button>
      </form>
    </div>
  );
}
