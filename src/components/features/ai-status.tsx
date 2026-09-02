"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function AIStatusPopover() {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button className="hidden items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 xl:flex" aria-label="AI status">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            AI Receptionist Online
          </button>
        }
      />
      <PopoverContent align="end" className="w-72">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold">AI Receptionist</p>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium",
                "bg-emerald-100 text-emerald-700"
              )}
            >
              Operational
            </span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active Calls</span>
              <span className="font-semibold">4</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Today&apos;s Calls</span>
              <span className="font-semibold">382</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Provider Health</span>
              <span className="font-semibold text-emerald-600">Excellent</span>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
