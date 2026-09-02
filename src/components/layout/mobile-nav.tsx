"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Phone, CalendarCheck, Users, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { label: "Home", href: "/", icon: Home },
  { label: "Calls", href: "/live", icon: Phone },
  { label: "Bookings", href: "/reservations", icon: CalendarCheck },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "More", href: "/analytics", icon: MoreHorizontal },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card lg:hidden">
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground",
              active && "text-primary"
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
