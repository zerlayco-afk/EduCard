import { SideNav } from "./SideNav";
import { logout } from "@/lib/actions/auth";
import { LogOut } from "lucide-react";

export function DashboardNav({ admin }: { admin: boolean }) {
  const items = [
    { href: "/dashboard", label: "My card", icon: "CreditCard" as const },
    { href: "/dashboard/offers", label: "Partner offers", icon: "Tag" as const },
    { href: "/dashboard/favourites", label: "Favourites", icon: "Heart" as const },
    { href: "/dashboard/referrals", label: "Referrals & rewards", icon: "Users" as const },
    { href: "/dashboard/settings", label: "Account settings", icon: "Settings" as const },
    ...(admin ? [{ href: "/admin", label: "Admin", icon: "Shield" as const }] : []),
  ];
  return (
    <div className="space-y-3">
      <SideNav items={items} title="Account" />
      <form action={logout} className="hidden lg:block">
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-[14.5px] text-mist transition hover:bg-white/[0.04] hover:text-white">
          <LogOut className="size-[18px]" strokeWidth={1.7} /> Sign out
        </button>
      </form>
    </div>
  );
}
