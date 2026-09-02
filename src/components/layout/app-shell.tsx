"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto bg-background px-4 py-6 pb-20 sm:px-6 lg:pb-6">
          <div className="mx-auto max-w-[1400px] space-y-6">{children}</div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
