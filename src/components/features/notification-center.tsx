"use client";

import { useEffect } from "react";
import { Bell, CheckCheck, CalendarCheck, AlertTriangle, PhoneMissed } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotificationStore } from "@/stores/notifications";
import { notificationService } from "@/services";
import { relativeTime } from "@/lib/format";

const iconMap: Record<string, React.ReactNode> = {
  booking: <CalendarCheck className="h-4 w-4 text-emerald-600" />,
  escalation: <AlertTriangle className="h-4 w-4 text-amber-600" />,
  "missed-call": <PhoneMissed className="h-4 w-4 text-rose-600" />,
};

export function NotificationCenter() {
  const { notifications, unread, setNotifications, markAllRead } = useNotificationStore();

  useEffect(() => {
    notificationService.list().then(setNotifications);
  }, [setNotifications]);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-accent" aria-label="Notifications">
            <Bell className="h-[19px] w-[19px]" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-card" />
            )}
          </button>
        }
      />
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <button
            onClick={markAllRead}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        </div>
        <ScrollArea className="h-80">
          <div className="divide-y divide-border">
            {notifications.map((n) => (
              <div key={n.id} className="flex gap-3 px-4 py-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent">
                  {iconMap[n.type] ?? <span className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{n.body}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                    {relativeTime(n.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
