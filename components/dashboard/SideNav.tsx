"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChartColumn, CreditCard, Gift, Heart, Inbox, LayoutGrid, Settings, Shield, Store, Tag, Users } from "lucide-react";

const ICONS = { ArrowLeft, ChartColumn, CreditCard, Gift, Heart, Inbox, LayoutGrid, Settings, Shield, Store, Tag, Users };
export type NavIcon = keyof typeof ICONS;

export function SideNav({ items, title }: { items: { href: string; label: string; icon: NavIcon }[]; title: string }) {
  const path = usePathname();
  return (
    <nav aria-label={title} className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {items.map(({ href, label, icon }) => {
          const I = ICONS[icon];
          const active = href === items[0].href ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className="flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-[14.5px] text-mist transition hover:bg-white/[0.04] hover:text-white aria-[current=page]:bg-gold/10 aria-[current=page]:font-semibold aria-[current=page]:text-gold-light">
                <I className="size-[18px]" strokeWidth={1.7} /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
