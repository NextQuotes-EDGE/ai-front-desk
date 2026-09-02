"use client";

import Link from "next/link";
import { Phone, CalendarCheck, Percent, Wallet, RotateCcw, Box, UserCheck, Zap, Timer } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics, fetchCalls } from "@/services";
import { MetricCard } from "@/components/features/metric-card";
import { StatusBadge } from "@/components/features/status-badge";
import { CallStatus } from "@/components/features/call-status";
import { PageHeader } from "@/components/features/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { CallsOverTimeChart } from "@/components/features/charts/calls-over-time";
import { OutcomesDonut } from "@/components/features/charts/outcomes-donut";
import { CallToRevenueFunnel } from "@/components/features/call-to-revenue";
import { AIPerformancePanel } from "@/components/features/ai-performance";
import { RecentConversations } from "@/components/features/recent-conversations";

const secondaryMetrics = [
  { label: "Missed calls recovered", value: "32", icon: RotateCcw, hint: "+9 this week", trend: "up" as const },
  { label: "AI containment rate", value: "76.4%", icon: Box, progress: 76.4, trend: "up" as const },
  { label: "Human transfers", value: "41", icon: UserCheck, hint: "3.2% of calls", trend: "up" as const },
  { label: "Avg response time", value: "1.8s", icon: Zap, hint: "−0.4s", trend: "down" as const },
  { label: "AI minutes used", value: "742", icon: Timer, hint: "of 1,000", trend: "up" as const },
];

const iconMap: Record<string, typeof Phone> = {
  phone: Phone,
  calendar: CalendarCheck,
  percent: Percent,
  wallet: Wallet,
};

export default function OverviewPage() {
  const { data: analytics, isLoading: loadingAnalytics } = useQuery({
    queryKey: ["analytics"],
    queryFn: fetchAnalytics,
  });
  const { data: calls, isLoading: loadingCalls } = useQuery({
    queryKey: ["calls"],
    queryFn: fetchCalls,
  });

  const liveCalls = (calls ?? []).filter(
    (c) => c.status === "handling" || c.status === "escalating" || c.status === "waiting"
  );

  return (
    <>
      <PageHeader
        title="Good morning, Grand Meridian"
        description="Here's what your AI Front Desk handled today."
        actions={
          <>
            <button className="rounded-lg border px-3 py-2 min-h-[44px] text-sm font-medium hover:bg-accent">
              Export
            </button>
            <button className="rounded-lg bg-primary px-3 py-2 min-h-[44px] text-sm font-medium text-primary-foreground hover:bg-primary/90">
              View Live Operations
            </button>
          </>
        }
      />

      {/* KPI Cards */}
      {loadingAnalytics ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {analytics!.kpis.map((kpi, i) => {
            const Icon = iconMap[kpi.icon] ?? Phone;
            return (
              <MetricCard
                key={kpi.label}
                label={kpi.label}
                value={kpi.value}
                delta={kpi.delta}
                deltaTrend={kpi.deltaTrend}
                icon={Icon}
                highlighted={i === 3}
              />
            );
          })}
        </div>
      )}

      {/* Secondary metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {secondaryMetrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <div className="mb-2 flex gap-2">
              <m.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
            </div>
            <p className="text-xl font-bold">{m.value}</p>
            {m.hint && (
              <p
                className={`text-[11px] font-medium ${
                  m.trend === "up" && m.label !== "AI minutes used"
                    ? "text-emerald-600"
                    : "text-muted-foreground"
                }`}
              >
                {m.hint}
              </p>
            )}
            {m.progress !== undefined && (
              <div className="mt-2 h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${m.progress}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Live Calls */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <h3 className="text-sm font-semibold">Live Calls</h3>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {liveCalls.length} active
            </span>
          </div>
          <Link href="/live" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
            View Live Operations →
          </Link>
        </div>
        <div className="overflow-x-auto">
          {/* Mobile card view */}
          <ul className="divide-y divide-border md:hidden">
            {loadingCalls ? (
              <li><Skeleton className="h-20 w-full" /></li>
            ) : (
              liveCalls.map((c) => (
                <li key={c.id} className="space-y-2 px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{c.callerNumber}</p>
                    <CallStatus status={c.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <StatusBadge variant="default" className="capitalize">{c.intent}</StatusBadge>
                    <span>{c.locationName}</span>
                    <span className="tabular-nums">{c.duration}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
          {/* Desktop table */}
          <table className="hidden min-w-full divide-y divide-border md:table">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Caller</th>
                <th className="px-5 py-3">Intent</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">AI Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingCalls ? (
                <tr><td colSpan={5}><Skeleton className="h-16 w-full" /></td></tr>
              ) : (
                liveCalls.map((c) => (
                  <tr key={c.id} className="hover:bg-accent/40">
                    <td className="px-5 py-3.5 font-medium">{c.callerNumber}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge variant="default" className="capitalize">{c.intent}</StatusBadge>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">{c.locationName}</td>
                    <td className="px-5 py-3.5 text-sm tabular-nums text-muted-foreground">{c.duration}</td>
                    <td className="px-5 py-3.5"><CallStatus status={c.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CallsOverTimeChart />
        </div>
        <OutcomesDonut />
      </div>

      {/* Revenue + funnel */}
            <CallToRevenueFunnel />

      {/* AI performance */}
      <AIPerformancePanel />

      {/* Recent conversations */}
      <RecentConversations />
    </>
  );
}
