"use client";

import { useQuery } from "@tanstack/react-query";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { fetchAnalytics } from "@/services";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Skeleton } from "@/components/ui/skeleton";

export function OutcomesDonut() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  return (
    <SectionCard className="h-full">
      <SectionHeader title="Call Outcomes" />
      {isLoading || !data ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-40 w-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.outcomes}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={78}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {data.outcomes.map((o) => (
                    <Cell key={o.name} fill={o.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xl font-bold">12,840</p>
              <p className="text-[11px] text-muted-foreground">Total calls</p>
            </div>
          </div>

          <ul className="w-full space-y-2 text-sm">
            {data.outcomes.map((o) => (
              <li key={o.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: o.color }} />
                <span className="flex-1 text-muted-foreground">{o.name}</span>
                <span className="font-semibold">{o.value}%</span>
              </li>
            ))}
          </ul>

          <div className="w-full border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Top Customer Intents
            </p>
            <ul className="space-y-2">
              {data.topIntents.map((i) => (
                <li key={i.name} className="flex items-center gap-2 text-sm">
                  <span className="w-28 text-muted-foreground">{i.name}</span>
                  <div className="h-1.5 flex-1 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${i.value * 2}%` }} />
                  </div>
                  <span className="w-9 text-right font-semibold">{i.value}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
