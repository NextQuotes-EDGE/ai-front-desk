import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  delta,
  deltaTrend = "up",
  icon: Icon,
  highlighted = false,
  progress,
  hint,
}: {
  label: string;
  value: string;
  delta?: string;
  deltaTrend?: "up" | "down";
  icon: LucideIcon;
  highlighted?: boolean;
  progress?: number;
  hint?: string;
}) {
  const positive = deltaTrend === "up";
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-card",
        highlighted && "bg-primary text-primary-foreground"
      )}
    >
      <div className="mb-4 flex items-start justify-between">
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg",
            highlighted ? "bg-white/15" : "bg-primary/10 text-primary"
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </div>
        {delta && (
          <span
            className={cn(
              "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold",
              highlighted
                ? "bg-white/10 text-emerald-100"
                : positive
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
            )}
          >
            {positive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {delta}
          </span>
        )}
      </div>
      <p className={cn("text-xs font-medium", highlighted ? "text-primary-foreground/70" : "text-muted-foreground")}>
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      {progress !== undefined && (
        <div className={cn("mt-2 h-1.5 rounded-full", highlighted ? "bg-white/20" : "bg-muted")}>
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${progress}%`, opacity: highlighted ? 0.8 : 1 }}
          />
        </div>
      )}
      {hint && (
        <p className={cn("mt-0.5 text-[11px]", highlighted ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {hint}
        </p>
      )}
    </div>
  );
}
