"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Phone, CalendarCheck, Users, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app";
import { sidebarNav, findActiveHref } from "@/config/nav";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const tabs = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Calls", href: "/live", icon: Phone },
  { label: "Bookings", href: "/reservations", icon: CalendarCheck },
  { label: "Customers", href: "/customers", icon: Users },
];

export function MobileNav() {
  const pathname = usePathname();
  const activeHref = findActiveHref(pathname);
  const { mobileMoreOpen, setMobileMoreOpen } = useAppStore();

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card lg:hidden safe-area-bottom">
        {tabs.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2 min-h-[48px] text-[11px] text-muted-foreground",
                active && "text-primary"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMobileMoreOpen(true)}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 py-2 min-h-[48px] text-[11px] text-muted-foreground"
          )}
        >
          <MoreHorizontal className="h-5 w-5" />
          More
        </button>
      </nav>

      {/* More navigation bottom sheet */}
      <Sheet open={mobileMoreOpen} onOpenChange={setMobileMoreOpen}>
        <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto p-0">
          <SheetTitle className="px-5 pt-5 pb-2 text-base font-semibold">Navigation</SheetTitle>
          <nav className="space-y-1 px-3 pb-6">
            {sidebarNav.map((group, i) => (
              <div key={i}>
                {group.label && (
                  <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.label}
                  </p>
                )}
                {group.items.map((item) => {
                  const active = activeHref === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMoreOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 min-h-[44px] text-[13px] text-foreground/70 hover:bg-accent",
                        active && "bg-accent font-semibold text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">{item.title}</span>
                      {item.pulse && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
                      {item.badge && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 text-[11px] font-medium",
                            item.badgeClass === "amber"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-accent text-muted-foreground"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
