"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, ChevronDown, Menu, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app";
import { setAuthenticated } from "@/lib/auth";
import { CommandPalette } from "@/components/features/command-palette";
import { NotificationCenter } from "@/components/features/notification-center";
import { AIStatusPopover } from "@/components/features/ai-status";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export function Topbar() {
  const { setMobileSidebarOpen } = useAppStore();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden size-9"
        onClick={() => setMobileSidebarOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Global search */}
      <div
        className="relative hidden max-w-md flex-1 cursor-text items-center sm:flex"
        onClick={() => setSearchOpen(true)}
      >
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
        <div className="w-full rounded-lg bg-muted py-2 pl-9 pr-14 text-sm text-muted-foreground">
          Search calls, customers, reservations...
        </div>
        <kbd className="absolute right-3 rounded border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* Location */}
        <Button variant="outline" size="sm" className="hidden md:flex">
          <MapPin className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
          Main Branch
          <ChevronDown className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
        </Button>
        {/* Date range */}
        <Button variant="outline" size="sm" className="hidden sm:flex">
          <Calendar className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
          Today
          <ChevronDown className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" />
        </Button>

        {/* AI status */}
        <AIStatusPopover />

        {/* Notifications */}
        <NotificationCenter />

        {/* Avatar */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="hidden rounded-full sm:inline-flex"
                aria-label="Account"
              />
            }
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              EA
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-foreground">Eleanor Adeyemi</p>
                  <p className="text-xs font-normal text-muted-foreground">Owner · Grand Meridian</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
            </DropdownMenuGroup>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <User className="size-4" />
              Business profile
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => {
              setAuthenticated(false);
              window.location.href = "/login";
            }}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
