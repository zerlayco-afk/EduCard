import { SideNav } from "@/components/dashboard/SideNav";

export function AdminNav() {
  return (
    <SideNav
      title="Admin"
      items={[
        { href: "/admin", label: "Overview", icon: "ChartColumn" },
        { href: "/admin/partners", label: "Partners & discounts", icon: "Store" },
        { href: "/admin/categories", label: "Categories", icon: "LayoutGrid" },
        { href: "/admin/applications", label: "Applications", icon: "Inbox" },
        { href: "/admin/customers", label: "Customers", icon: "Users" },
        { href: "/admin/purchases", label: "Purchases", icon: "CreditCard" },
        { href: "/admin/referrals", label: "Referral rewards", icon: "Gift" },
        { href: "/dashboard", label: "My account", icon: "ArrowLeft" },
      ]}
    />
  );
}
