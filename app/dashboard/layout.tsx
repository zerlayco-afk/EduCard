import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: { default: "My EduCard", template: "%s · My EduCard" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  return (
    <>
      <Navbar />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[230px_1fr] lg:py-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-4 hidden px-4 text-[13px] text-mist lg:block">Hi, <span className="text-white">{user.full_name.split(" ")[0]}</span></p>
          <DashboardNav admin={user.role === "admin"} />
        </aside>
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </>
  );
}
