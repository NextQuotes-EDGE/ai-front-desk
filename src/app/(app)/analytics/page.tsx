"use client";

import { Suspense, useMemo, useState } from "react";
import {
  Phone,
  Bot,
  Percent,
  Timer,
  PhoneMissed,
  CalendarCheck,
  Clock,
  Voicemail,
  UserCheck,
  CalendarDays,
  Wallet,
  Users,
  MapPin,
  Cpu,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics, fetchCalls, fetchCustomers, fetchReservations, fetchLocations } from "@/services";
import type { TargetMetric } from "@/types";
import { mockLocations } from "@/lib/mock-data";
import { formatCurrency, formatSeconds, pct } from "@/lib/format";
import { PageHeader } from "@/components/features/page-header";
import { MetricCard } from "@/components/features/metric-card";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { CallsOverTimeChart } from "@/components/features/charts/calls-over-time";
import { OutcomesDonut } from "@/components/features/charts/outcomes-donut";
import { CallToRevenueFunnel } from "@/components/features/call-to-revenue";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ANALYTICS_TAB_MAP: Record<string, string> = { revenue: "revenue", calls: "calls" };

const rangeOptions = ["Today", "7d", "30d", "90d"];

const performanceColors = ["#34d399", "#2457eb", "#34d399", "#a78bfa", "#2457eb", "#34d399"];

const aiPerformanceRows: TargetMetric[] = [
  { label: "Resolution Rate", actual: "87.2%", actualValue: 87.2, target: "82%", onTrack: true },
  { label: "Containment", actual: "76.4%", actualValue: 76.4, target: "70%", onTrack: true },
  { label: "Accuracy", actual: "94.1%", actualValue: 94.1, target: "90%", onTrack: true },
  { label: "Success Rate", actual: "91.2%", actualValue: 91.2, target: "85%", onTrack: true },
  { label: "Avg Handling Time", actual: "01:48", actualValue: 78, target: "02:00", onTrack: true },
  { label: "Callbacks Booked", actual: "84", actualValue: 84, target: "60", onTrack: true },
  { label: "Appointments Booked", actual: "122", actualValue: 122, target: "100", onTrack: true },
];

const aiVsHuman = [
  { metric: "Calls handled", ai: 87, human: 13 },
  { metric: "Resolution rate", ai: 87, human: 92 },
  { metric: "Avg handling time (s)", ai: 108, human: 212 },
  { metric: "Customer satisfaction", ai: 92, human: 88 },
];

const revenueBySource = [
  { source: "AI Reserved (phone)", value: 28400000 },
  { source: "Walk-in", value: 12100000 },
  { source: "Online booking", value: 8400000 },
  { source: "Appointment (spa)", value: 5120000 },
  { source: "Events & packages", value: 3900000 },
];

const durationDistribution = [
  { label: "< 1 min", value: 18 },
  { label: "1 – 2 min", value: 34 },
  { label: "2 – 3 min", value: 26 },
  { label: "3 – 5 min", value: 15 },
  { label: "5+ min", value: 7 },
];

const holdingTimes = [
  { label: "Avg time to answer", value: "1.8s", good: true },
  { label: "Avg queue wait", value: "32s", good: true },
  { label: "Max hold time", value: "4:12", good: false },
  { label: "Abandonment rate", value: "2.1%", good: true },
];

const aiHandling = {
  answeredByAI: "11,284",
  handledByAI: "8,612",
  escalationRate: "3.2%",
  containment: "76.4%",
  avgConfidence: "93.8%",
  fallbackEvents: 214,
};

const fallbackEvents = [
  { id: "f1", reason: "Low confidence intent", count: 86 },
  { id: "f2", reason: "Negative sentiment detected", count: 64 },
  { id: "f3", reason: "Explicit human request", count: 38 },
  { id: "f4", reason: "Payment processing required", count: 26 },
];

function MetricGrid({ loading, items }: { loading: boolean; items: { label: string; value: string; icon: typeof Phone }[] }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((m) => (
        <MetricCard key={m.label} label={m.label} value={m.value} icon={m.icon} />
      ))}
    </div>
  );
}

function OverviewTab() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  const kpiItems = [
    { label: "Calls Answered by AI", value: "11,284", icon: Phone },
    { label: "Calls Handled by AI", value: "8,612", icon: Bot },
    { label: "AI Resolution Rate", value: pct(87.2), icon: Percent },
    { label: "Avg Handling Time", value: "01:48", icon: Timer, hint: "per AI call" },
    { label: "Missed Calls", value: "126", icon: PhoneMissed },
    { label: "Care Calls", value: "340", icon: CalendarCheck },
    { label: "Avg Wait Time", value: "32s", icon: Clock },
    { label: "Voicemails", value: "58", icon: Voicemail },
    { label: "Escalations", value: "41", icon: UserCheck },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpiItems.map((m) => (
          <MetricCard key={m.label} label={m.label} value={m.value} hint={m.hint} icon={m.icon} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CallsOverTimeChart />
        </div>
        <OutcomesDonut />
      </div>

      <SectionCard>
        <SectionHeader
          title="Revenue funnel"
          description="Attribution across the current period"
          action={
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
              ₦28.4M total
            </span>
          }
        />
        {isLoading || !data ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-2 lg:col-span-2">
              {data.funnel.map((stage, i) => (
                <div key={stage.label} className="flex items-center gap-4">
                  <div className="w-44 shrink-0">
                    <p className="text-sm font-medium">{stage.label}</p>
                  </div>
                  <div className="flex-1">
                    <div
                      className="h-9 rounded-md"
                      style={{
                        width: `${(stage.raw / 12840) * 100}%`,
                        background: performanceColors[i % performanceColors.length],
                        minWidth: 20,
                      }}
                    />
                  </div>
                  <span className="w-24 shrink-0 text-right text-sm font-bold tabular-nums">{stage.value}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 border-t pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Booking value</p>
                <p className="text-lg font-bold">₦22,100</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Conversion rate</p>
                <p className="text-lg font-bold">14.5%</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">AI-assisted revenue</p>
                <p className="text-lg font-bold text-emerald-600">₦28.4M</p>
              </div>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function PerformanceTab() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const rows = data?.aiPerformance ?? aiPerformanceRows;

  return (
    <div className="space-y-4">
      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <SectionCard>
          <SectionHeader
            title="AI performance vs target"
            description="Key operating metrics vs their configured targets"
          />
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((m, i) => (
              <div key={m.label} className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
                  <p className="text-sm font-bold">{m.actual}</p>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(m.actualValue, 100)}%`, background: performanceColors[i % performanceColors.length] }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Target <span className="font-medium text-foreground">{m.target}</span>
                  {m.onTrack && <span className="text-emerald-600"> · ✓ on track</span>}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard>
        <SectionHeader
          title="AI vs Human"
          description="Comparison across core call metrics"
        />
        <div className="space-y-4">
          {aiVsHuman.map((row) => (
            <div key={row.metric}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium">{row.metric}</span>
                <span className="text-xs text-muted-foreground">
                  AI <span className="font-semibold text-foreground">{row.ai}</span> · Human{" "}
                  <span className="font-semibold text-foreground">{row.human}</span>
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary" style={{ width: `${(row.ai / (row.ai + row.human)) * 100}%` }} />
                <div className="h-full bg-violet-300" style={{ width: `${(row.human / (row.ai + row.human)) * 100}%` }} />
              </div>
            </div>
          ))}
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> AI
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-300" /> Human
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function RevenueTab() {
  const { isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const total = revenueBySource.reduce((acc, r) => acc + r.value, 0);

  const kpis = [
    { label: "Bookings", value: "1,284", icon: CalendarDays },
    { label: "Revenue", value: "₦28.4M", icon: Wallet },
    { label: "Avg Booking Value", value: "₦22,100", icon: TrendingUp },
  ];

  return (
    <div className="space-y-4">
      <MetricGrid loading={isLoading} items={kpis} />

      <CallToRevenueFunnel />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <CallsOverTimeChart />
        <SectionCard>
          <SectionHeader title="Revenue by source" />
          {isLoading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="space-y-3">
              {revenueBySource.map((r) => (
                <div key={r.source} className="flex items-center gap-3">
                  <span className="w-44 shrink-0 text-sm text-muted-foreground">{r.source}</span>
                  <div className="h-6 flex-1 rounded-md bg-muted">
                    <div
                      className="h-full rounded-md bg-emerald-500"
                      style={{ width: `${(r.value / total) * 100}%` }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-sm font-bold tabular-nums">{formatCurrency(r.value)}</span>
                </div>
              ))}
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm">
                <span className="font-medium text-muted-foreground">Total</span>
                <span className="font-bold">{formatCurrency(total)}</span>
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function CallsTab() {
  const { data: calls, isLoading } = useQuery({ queryKey: ["calls"], queryFn: fetchCalls });

  const metrics = useMemo(() => {
    const list = calls ?? [];
    const durations = list.map((c) => c.durationSeconds);
    const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
    const missed = list.filter((c) => c.status === "missed").length;
    const escalated = list.filter((c) => c.status === "escalating").length;
    const voicemail = list.filter((c) => c.outcome === "callback").length;
    const abandoned = list.filter((c) => c.durationSeconds < 10 && c.durationSeconds > 0).length;
    return {
      avg,
      missed,
      escalated,
      voicemail,
      abandoned,
    };
  }, [calls]);

  const kpis = [
    { label: "Avg Handling Time", value: formatSeconds(metrics.avg), icon: Timer },
    { label: "Missed", value: String(metrics.missed), icon: PhoneMissed },
    { label: "Voicemail", value: String(metrics.voicemail), icon: Voicemail },
    { label: "Abandoned", value: String(metrics.abandoned), icon: AlertTriangle },
  ];

  const outcomeRows = useMemo(() => {
    const list = calls ?? [];
    const counts = new Map<string, number>();
    list.forEach((c) => {
      const key = c.outcome ?? "other";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [calls]);
  const outcomeTotal = outcomeRows.reduce((a, r) => a + r.value, 0) || 1;

  return (
    <div className="space-y-4">
      <MetricGrid loading={isLoading} items={kpis} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard>
          <SectionHeader title="Duration distribution" description="Share of calls by length" />
          {isLoading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="space-y-3">
              {durationDistribution.map((d) => (
                <div key={d.label} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-sm text-muted-foreground">{d.label}</span>
                  <div className="h-6 flex-1 rounded-md bg-muted">
                    <div className="h-full rounded-md bg-primary" style={{ width: `${d.value * 2}%` }} />
                  </div>
                  <span className="w-10 text-right text-sm font-semibold tabular-nums">{d.value}%</span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard>
          <SectionHeader title="Outcome breakdown" />
          {isLoading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="space-y-3">
              {outcomeRows.map((o) => (
                <div key={o.name} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-sm capitalize text-muted-foreground">{o.name}</span>
                  <div className="h-6 flex-1 rounded-md bg-muted">
                    <div className="h-full rounded-md bg-violet-400" style={{ width: `${(o.value / outcomeTotal) * 100}%` }} />
                  </div>
                  <span className="w-10 text-right text-sm font-semibold tabular-nums">{o.value}</span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard>
        <SectionHeader title="Holding time stats" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {holdingTimes.map((h) => (
            <div key={h.label} className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">{h.label}</p>
              </div>
              <p className={cn("mt-1 text-xl font-bold", h.good ? "text-emerald-600" : "text-rose-600")}>{h.value}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function CustomersTab() {
  const { data: customers, isLoading: loadingCustomers } = useQuery({ queryKey: ["customers"], queryFn: fetchCustomers });
  const { data: reservations, isLoading: loadingReservations } = useQuery({ queryKey: ["reservations"], queryFn: fetchReservations });

  const stats = useMemo(() => {
    const list = customers ?? [];
    const active = list.filter((c) => c.status === "active" || c.status === "vip").length;
    const newC = list.filter((c) => c.status === "new").length;
    const vip = list.filter((c) => c.status === "vip").length;
    const churned = list.filter((c) => c.status === "churned").length;
    const res = reservations ?? [];
    const totalBookings = list.reduce((a, c) => a + c.bookings, 0) || 1;
    const bookingRate = Math.round((res.filter((r) => r.aiAssisted).length / (res.length || 1)) * 100);
    const csat = 4.6;
    return { active, newC, vip, churned, totalBookings, bookingRate, csat };
  }, [customers, reservations]);

  const kpis = [
    { label: "Active Customers", value: String(stats.active), icon: Users },
    { label: "New Customers", value: String(stats.newC), icon: UserCheck },
    { label: "Booking Rate (AI)", value: pct(stats.bookingRate), icon: Percent },
    { label: "CSAT", value: `${stats.csat} / 5`, icon: Sparkles },
  ];

  const statusRows = [
    { label: "Active", value: stats.active, color: "bg-emerald-500" },
    { label: "VIP", value: stats.vip, color: "bg-violet-400" },
    { label: "New", value: stats.newC, color: "bg-primary" },
    { label: "Churned", value: stats.churned, color: "bg-rose-400" },
  ];
  const statusTotal = Math.max(stats.active + stats.newC + stats.vip + stats.churned, 1);

  return (
    <div className="space-y-4">
      <MetricGrid loading={loadingCustomers || loadingReservations} items={kpis} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard className="lg:col-span-1">
          <SectionHeader title="New vs returning" description="Share of customers by segment" />
          <div className="space-y-3">
            {statusRows.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-sm text-muted-foreground">{s.label}</span>
                <div className="h-2.5 flex-1 rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${(s.value / statusTotal) * 100}%`, background: s.color }} />
                </div>
                <span className="w-8 text-right text-sm font-semibold tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 border-t pt-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Returning share</p>
              <p className="text-lg font-bold">{pct(Math.round(((stats.active + stats.vip) / statusTotal) * 100))}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">New share</p>
              <p className="text-lg font-bold">{pct(Math.round((stats.newC / statusTotal) * 100))}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="lg:col-span-2">
          <SectionHeader title="Customer satisfaction" description="Overall quality of the AI front desk experience" />
          {loadingCustomers ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">CSAT (avg)</p>
                  <p className="text-sm font-bold">4.6 / 5</p>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: "92%" }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">Would recommend</p>
                  <p className="text-sm font-bold">94%</p>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: "94%" }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">Positive sentiment</p>
                  <p className="text-sm font-bold">88%</p>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-violet-400" style={{ width: "88%" }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs font-medium text-muted-foreground">Avg booking value / customer</p>
                  <p className="text-sm font-bold">{formatCurrency(Math.round(stats.totalBookings / Math.max(customers?.length ?? 1, 1)))}</p>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: "78%" }} />
                </div>
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function LocationsTab() {
  const { data: locations, isLoading } = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  const rows = locations ?? mockLocations;
  const maxCalls = Math.max(...rows.map((l) => l.calls), 1);

  return (
    <SectionCard>
      <SectionHeader title="Locations overview" description="Performance across your physical locations" />
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Calls</th>
              <th className="px-4 py-3">Bookings</th>
              <th className="px-4 py-3">Resolution Rate</th>
              <th className="px-4 py-3">Avg Handling</th>
              <th className="px-4 py-3">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-16 w-full" /></td></tr>
            ) : (
              rows.map((l) => (
                <tr key={l.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{l.name}</p>
                        <StatusBadge variant="success" className="mt-0.5">{l.status}</StatusBadge>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="mb-1 text-sm font-semibold tabular-nums">{l.calls}</div>
                    <div className="h-1.5 w-32 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(l.calls / maxCalls) * 100}%` }} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium tabular-nums">{l.bookings}</td>
                  <td className="px-4 py-3">
                    <div className="mb-1 flex items-center gap-2 text-sm">
                      <span className="font-semibold tabular-nums">{87 + (l.id.charCodeAt(1) % 8)}%</span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">on track</span>
                    </div>
                    <div className="h-1.5 w-32 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${87 + (l.id.charCodeAt(1) % 8)}%` }} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                    {formatSeconds(96 + (l.id.charCodeAt(1) % 30))}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium tabular-nums text-emerald-600">{formatCurrency(l.revenue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

function AITab() {
  const { isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  const kpis = [
    { label: "AI Handled", value: aiHandling.handledByAI, icon: Bot },
    { label: "Escalation Rate", value: aiHandling.escalationRate, icon: UserCheck },
    { label: "Containment", value: aiHandling.containment, icon: Percent },
    { label: "Avg Confidence", value: aiHandling.avgConfidence, icon: Cpu },
    { label: "Fallback Events", value: String(aiHandling.fallbackEvents), icon: AlertTriangle },
  ];

  const fallbackTotal = fallbackEvents.reduce((a, f) => a + f.count, 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((m) => (
          <MetricCard key={m.label} label={m.label} value={m.value} icon={m.icon} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CallsOverTimeChart />
        </div>

        <SectionCard>
          <SectionHeader title="AI vs Human calls" description="Breakdown of handling" />
          {isLoading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span>Handled by AI</span>
                  <span className="font-semibold">87%</span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: "87%" }} />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span>Handled by Human</span>
                  <span className="font-semibold">13%</span>
                </div>
                <div className="h-3 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-violet-400" style={{ width: "13%" }} />
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fallback events</p>
                <ul className="space-y-2">
                  {fallbackEvents.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 text-sm">
                      <span className="flex-1 text-muted-foreground">{f.reason}</span>
                      <span className="font-semibold tabular-nums">{f.count}</span>
                      <span className="w-10 text-xs text-muted-foreground">{pct(Math.round((f.count / fallbackTotal) * 100))}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function QualityTab() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const quality = data?.quality;
  const breakdown = quality?.breakdown ?? [
    { label: "Accuracy", score: 95 },
    { label: "Compliance", score: 98 },
    { label: "Tone", score: 91 },
    { label: "Tool Usage", score: 94 },
    { label: "Resolution", score: 89 },
  ];

  const trend = [
    { label: "Mon", score: 89 },
    { label: "Tue", score: 91 },
    { label: "Wed", score: 90 },
    { label: "Thu", score: 93 },
    { label: "Fri", score: 92 },
    { label: "Sat", score: 94 },
    { label: "Sun", score: 93 },
  ];
  const maxTrend = Math.max(...trend.map((t) => t.score), 100);

  return (
    <div className="space-y-4">
      <SectionCard>
        <SectionHeader
          title="Overall quality score"
          description={quality ? `${quality.total} out of ${quality.max}` : "Aggregated quality across scored calls"}
        />
        {isLoading || !quality ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex items-center gap-6">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-8 border-muted">
                <div
                  className="absolute inset-0 rounded-full border-8 border-primary"
                  style={{ clipPath: `inset(${100 - quality.total}% 0 0 0)` }}
                />
                <div className="text-center">
                  <p className="text-3xl font-bold">{quality.total}</p>
                  <p className="text-[11px] text-muted-foreground">of {quality.max}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold">Quality breakdown</p>
                <p className="mt-1 text-xs text-muted-foreground">Weighted across every scored call</p>
              </div>
            </div>
            <div className="space-y-3">
              {breakdown.map((b) => (
                <div key={b.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{b.label}</span>
                    <span className="font-semibold tabular-nums">{pct(b.score)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", b.score >= 90 ? "bg-emerald-500" : b.score >= 80 ? "bg-amber-400" : "bg-rose-400")}
                      style={{ width: `${b.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Quality score trend" description="Last 7 days" />
        <div className="space-y-2">
          {trend.map((t) => (
            <div key={t.label} className="flex items-center gap-3">
              <span className="w-10 shrink-0 text-sm text-muted-foreground">{t.label}</span>
              <div className="h-6 flex-1 rounded-md bg-muted">
                <div className="h-full rounded-md bg-primary" style={{ width: `${(t.score / maxTrend) * 100}%` }} />
              </div>
              <span className="w-10 text-right text-sm font-semibold tabular-nums">{t.score}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <AnalyticsPageContent />
    </Suspense>
  );
}

function AnalyticsPageContent() {
  const searchParams = useSearchParams();
  const tab = ANALYTICS_TAB_MAP[searchParams.get("tab") ?? ""] ?? "overview";

  const [range, setRange] = useState("30d");
  const { data: locations, isLoading: loadingLocations } = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  void locations;

  return (
    <>
      <PageHeader
        title="Analytics Center"
        description="Deep-dive into call, revenue, quality and AI performance metrics."
        actions={
          <Select value={range} onValueChange={(v) => setRange(v ?? "30d")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {rangeOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {loadingLocations && (
        <div className="mb-2 text-xs text-muted-foreground">Refreshing location data…</div>
      )}

      <Tabs key={tab} defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="calls">Calls</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="ai">AI</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <TabsContent value="overview">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="performance">
            <PerformanceTab />
          </TabsContent>
          <TabsContent value="revenue">
            <RevenueTab />
          </TabsContent>
          <TabsContent value="calls">
            <CallsTab />
          </TabsContent>
          <TabsContent value="customers">
            <CustomersTab />
          </TabsContent>
          <TabsContent value="locations">
            <LocationsTab />
          </TabsContent>
          <TabsContent value="ai">
            <AITab />
          </TabsContent>
          <TabsContent value="quality">
            <QualityTab />
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
