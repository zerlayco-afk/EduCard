import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · EduCard Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <Navbar />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[220px_1fr] lg:py-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-4 hidden px-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold lg:block">Admin</p>
          <AdminNav />
        </aside>
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </>
  );
}
