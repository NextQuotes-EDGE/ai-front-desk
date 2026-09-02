"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { fetchAnalytics } from "@/services";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Skeleton } from "@/components/ui/skeleton";

const colors = ["#34d399", "#2457eb", "#34d399", "#a78bfa", "#2457eb", "#34d399"];

export function AIPerformancePanel() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  return (
    <SectionCard>
      <SectionHeader
        title="AI Receptionist Performance"
        description="Target vs actual across key operating metrics"
        action={
          <span className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Performing well
          </span>
        }
      />
      {isLoading || !data ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            {data.aiPerformance.slice(0, 4).map((m, i) => (
              <div key={m.label}>
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
                  <p className="text-sm font-bold">{m.actual}</p>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(m.actualValue, 100)}%`, background: colors[i % colors.length] }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Target <span className="font-medium text-foreground">{m.target}</span>
                  <span className="text-emerald-600"> · ✓ on track</span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-center sm:grid-cols-3 lg:grid-cols-6">
            {data.aiPerformance.slice(4).map((m) => (
              <div key={m.label}>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {m.label}
                </p>
                <p className="text-lg font-bold">{m.actual}</p>
                <p className="text-[11px] text-emerald-600">Target {m.target}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </SectionCard>
  );
}
