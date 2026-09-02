import { cn } from "@/lib/utils";
import type { CallStatus } from "@/types";

const callStatusStyles: Record<CallStatus, string> = {
  handling: "bg-emerald-50 text-emerald-700 border-emerald-200",
  waiting: "bg-amber-50 text-amber-700 border-amber-200",
  escalating: "bg-rose-50 text-rose-700 border-rose-200",
  transferring: "bg-violet-50 text-violet-700 border-violet-200",
  completed: "bg-slate-100 text-slate-700 border-slate-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
  missed: "bg-slate-100 text-slate-600 border-slate-200",
  recovered: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const callStatusDot: Record<CallStatus, string> = {
  handling: "bg-emerald-500",
  waiting: "bg-amber-500",
  escalating: "bg-rose-500",
  transferring: "bg-violet-500",
  completed: "bg-slate-500",
  failed: "bg-rose-500",
  missed: "bg-slate-400",
  recovered: "bg-emerald-500",
};

export function CallStatus({ status }: { status: CallStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        callStatusStyles[status]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", callStatusDot[status])} />
      <span className="capitalize">{status}</span>
    </span>
  );
}
