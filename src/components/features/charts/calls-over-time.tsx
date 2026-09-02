"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { fetchAnalytics } from "@/services";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ranges = ["24H", "7D", "30D", "90D"];

export function CallsOverTimeChart() {
  const [range, setRange] = useState("30D");
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  return (
    <SectionCard className="h-full">
      <SectionHeader
        title="Calls Over Time"
        description="Incoming vs answered, missed, transferred & recovered"
        action={
          <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
            {ranges.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground",
                  range === r && "bg-card text-primary shadow-card"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />
      {isLoading || !data ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="h-64 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.callsOverTime} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="incoming" name="Incoming" fill="#93bbfd" radius={[3, 3, 0, 0]} />
              <Bar dataKey="answered" name="Answered" fill="#2457eb" radius={[3, 3, 0, 0]} />
              <Bar dataKey="missed" name="Missed" fill="#fb7185" radius={[3, 3, 0, 0]} />
              <Bar dataKey="recovered" name="Recovered" fill="#a78bfa" radius={[3, 3, 0, 0]} />
              <Line type="monotone" dataKey="transferred" name="Transferred" stroke="#fbbf24" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}
