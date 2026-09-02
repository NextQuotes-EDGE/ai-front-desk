import { EmptyState } from "@/components/features/empty-state";
import { ListTree } from "lucide-react";
import type { CallEvent } from "@/types";

const eventDot: Record<string, string> = {
  started: "bg-emerald-500",
  intent: "bg-primary",
  sentiment: "bg-amber-500",
  tool: "bg-violet-500",
  missed: "bg-slate-400",
  escalated: "bg-rose-500",
};

export function CallTimeline({ events }: { events: CallEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={ListTree}
        title="No events recorded"
        description="There are no timeline events for this call."
      />
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {events.map((e) => (
        <li key={e.id} className="relative">
          <span
            className={`absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full ${eventDot[e.type] ?? "bg-muted-foreground"}`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{e.label}</span>
            {e.timestamp && <span className="text-xs tabular-nums text-muted-foreground">{e.timestamp}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
