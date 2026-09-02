"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics } from "@/services";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Skeleton } from "@/components/ui/skeleton";
import type { FunnelStage } from "@/types";
import { formatCurrency, formatFull } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CallToRevenueFunnel() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });

  const attribution = data?.attribution;
  const funnel = attribution?.funnel ?? data?.funnel;
  const maxCount = funnel ? Math.max(...funnel.map((s) => s.count)) : 1;

  if (isLoading || !data || !funnel) {
    return <Skeleton className="h-[22rem] w-full" />;
  }

  const h = attribution?.headline;

  return (
    <SectionCard>
      <SectionHeader
        title="Call → Revenue"
        description={`Attribution funnel for the current period · ${h?.period ?? "30d"}`}
        action={
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {formatCurrency(h?.total ?? 0)} total
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Headline label="Revenue attributed" value={formatCurrency(h?.total ?? 0)} />
        <Headline
          label="vs previous period"
          value={(h && h.total > h.previousTotal ? "+" : "") + `${pctChange(h)}%`}
          tone={h && h.total >= h.previousTotal ? "emerald" : "rose"}
        />
        <Headline label="Conversion rate" value={`${h?.conversionPct ?? 0}%`} />
        <Headline label="Avg booking value" value={formatCurrency(h?.avgBookingValue ?? 0)} />
        <Headline label="Upsell revenue" value={`+${formatCurrency(h?.upsellRevenue ?? 0)}`} tone="emerald" />
        <Headline label="Recovered voicemail" value={formatCurrency(h?.recoveredRevenue ?? 0)} tone="emerald" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Funnel layers */}
        <div className="space-y-2 lg:col-span-2">
          {funnel.map((stage) => (
            <FunnelRow key={stage.label} stage={stage} maxCount={maxCount} />
          ))}
        </div>

        {/* Attribution summaries side-by-side */}
        <div className="grid grid-cols-1 content-start gap-4">
          {attribution && <BySource data={attribution.bySource} />}
          {attribution && <AIvsHuman data={attribution.byHandler} />}
        </div>
      </div>

      {/* Intent + time to value */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {attribution && <ByIntent data={attribution.byIntent} />}
        {attribution && <TimeToValue data={attribution.timeToValue} />}
      </div>
    </SectionCard>
  );
}

function Headline({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "emerald" | "rose";
}) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-lg font-bold tabular-nums",
          tone === "emerald" && "text-emerald-600",
          tone === "rose" && "text-rose-600"
        )}
      >
        {value}
      </p>
    </div>
  );
}

function pctChange(h: { total: number; previousTotal: number } | undefined): number {
  if (!h || h.previousTotal === 0) return 0;
  return Math.round(((h.total - h.previousTotal) / h.previousTotal) * 1000) / 10;
}

function FunnelRow({
  stage,
  maxCount,
}: {
  stage: FunnelStage;
  maxCount: number;
}) {
  const width = Math.max((stage.count / maxCount) * 100, 2);
  return (
    <div className="flex items-center gap-4">
      <div className="w-40 shrink-0">
        <p className="text-sm font-medium">{stage.label}</p>
        {stage.detail && <p className="text-[11px] leading-tight text-muted-foreground">{stage.detail}</p>}
      </div>
      <div className="flex-1">
        <div
          className="flex h-9 items-center rounded-md"
          style={{
            width: `${width}%`,
            background: stage.color ?? "#2457eb",
          }}
        >
          {typeof stage.conversionPct === "number" && width > 18 && (
            <span className="px-2 text-xs font-semibold text-white/90">{stage.conversionPct}%</span>
          )}
        </div>
        <div className="mt-0.5 flex justify-between text-[10px] text-muted-foreground">
          <span>{stage.count.toLocaleString()}</span>
          {typeof stage.dropoff === "number" && (
            <span className="text-rose-500">−{(stage.dropoff).toLocaleString()} drop</span>
          )}
        </div>
      </div>
      <span className="w-32 shrink-0 text-right text-sm font-bold tabular-nums">{stage.value}</span>
    </div>
  );
}

function BySource({
  data,
}: {
  data: { source: string; value: number; sharePct: number; color: string }[];
}) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Revenue by source
      </p>
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d.source} className="flex items-center gap-3">
            <span className="w-40 shrink-0 truncate text-sm text-muted-foreground">{d.source}</span>
            <div className="h-2.5 flex-1 rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${(d.value / total) * 100}%`, background: d.color }}
              />
            </div>
            <span className="w-16 shrink-0 text-right text-xs font-semibold tabular-nums">
              {formatCurrency(d.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIvsHuman({
  data,
}: {
  data: { handler: string; calls: number; bookings: number; revenue: number; conversionPct: number; color: string }[];
}) {
  const total = data.reduce((a, d) => a + d.revenue, 0) || 1;
  return (
    <div>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Attributed to handler
      </p>
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d.handler} className="rounded-lg border border-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                {d.handler}
              </span>
              <span className="text-sm font-bold tabular-nums">{formatCurrency(d.revenue)}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${(d.revenue / total) * 100}%`, background: d.color }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{d.bookings} bookings</span>
              <span>{d.conversionPct}% conversion</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ByIntent({
  data,
}: {
  data: { intent: string; count: number; value: number; color: string }[];
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <SectionCard className="p-4">
      <SectionHeader
        title="Revenue by intent"
        description={`${data.reduce((a, d) => a + d.count, 0)} bookings this period`}
        action={
          <span className="text-xs font-semibold text-muted-foreground">{formatCurrency(total)}</span>
        }
      />
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d.intent}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium">{d.intent}</span>
              <span className="tabular-nums text-muted-foreground">
                {d.count} · {formatCurrency(d.value)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${(d.value / max) * 100}%`, background: d.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function TimeToValue({
  data,
}: {
  data: { label: string; bookings: number; value: number }[];
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <SectionCard className="p-4">
      <SectionHeader
        title="Time to value"
        description="How quickly call bookings convert to revenue"
      />
      <div className="space-y-3">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-4">
            <span className="w-24 shrink-0 text-sm text-muted-foreground">{d.label}</span>
            <div className="h-4 flex-1 rounded-md bg-muted">
              <div
                className="h-full rounded-md bg-primary"
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </div>
            <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
              {formatFull(d.value)}
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
