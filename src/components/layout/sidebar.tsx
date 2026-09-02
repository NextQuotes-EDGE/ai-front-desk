"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { sidebarNav, sidebarBottomNav, findActiveHref } from "@/config/nav";
import { useAppStore } from "@/stores/app";
import { setAuthenticated } from "@/lib/auth";
import { BellRing, ChevronsUpDown, LogOut } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const activeHref = findActiveHref(pathname);

  return (
    <>
      <div className="flex h-16 items-center gap-2.5 px-5 border-b border-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <BellRing className="h-[18px] w-[18px]" />
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight">AI Front Desk</p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Voice Receptionist
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 text-[13px]">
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
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-foreground/70 hover:bg-accent hover:text-accent-foreground min-h-[44px]",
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

      <div className="space-y-1 border-t border-border px-3 py-3 text-[13px]">
        {sidebarBottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-lg px-3 py-2 min-h-[44px] text-foreground/70 hover:bg-accent"
            >
              <Icon className="h-4 w-4" />
              <span className="flex-1">{item.title}</span>
              {item.title === "System Status" && (
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
              )}
            </Link>
          );
        })}
        <div className="mt-2 border-t border-border pt-3">
          <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 min-h-[44px] text-left hover:bg-accent">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              EA
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-semibold">Eleanor Adeyemi</p>
              <p className="truncate text-[11px] text-muted-foreground">Owner · Grand Meridian</p>
            </div>
            <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        <button
          onClick={() => {
            setAuthenticated(false);
            window.location.href = "/login";
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 min-h-[44px] text-foreground/70 hover:bg-accent hover:text-accent-foreground"
        >
          <LogOut className="h-4 w-4" />
          <span className="flex-1 text-left">Sign out</span>
        </button>
      </div>
    </>
  );
}

export function Sidebar() {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useAppStore();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-card">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileSidebarOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
