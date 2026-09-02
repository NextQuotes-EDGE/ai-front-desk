"use client";

import {
  Activity,
  CircleCheckBig,
  TriangleAlert,
  CircleAlert,
  Server,
  Database,
  PhoneCall,
  MessageCircle,
  CreditCard,
  Bot,
  Clock,
  Wrench,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchSystemStatus } from "@/services";
import { mockSystemStatus } from "@/lib/mock-data";
import type { SystemServiceStatus } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";

const serviceMeta: Record<string, { icon: typeof Server; region: string; description: string }> = {
  "AI Engine": { icon: Bot, region: "eu-west (Dublin)", description: "Inference and language processing for your AI receptionist." },
  Telephony: { icon: PhoneCall, region: "Global (Twilio)", description: "Voice call routing, DTMF, and telephony infrastructure." },
  Database: { icon: Database, region: "eu-west (Dublin)", description: "Primary data store for bookings, customers, and settings." },
  "Booking Engine": { icon: Server, region: "eu-west (Dublin)", description: "Availability checking and reservation creation." },
  Messaging: { icon: MessageCircle, region: "Global (Twilio)", description: "SMS/WhatsApp messaging and delivery." },
  Payments: { icon: CreditCard, region: "PCI-DSS (VodaPay)", description: "Payment processing and invoicing." },
};

const statusVariant: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
  operational: "success",
  degraded: "warning",
  outage: "destructive",
};

const incidents = [
  { id: "in1", title: "Messaging delivery delay", status: "Resolved", time: "Yesterday, 14:00 – 14:40", detail: "A carrier upstream degraded delivery for ~40 minutes. All messages were retried and delivered." },
  { id: "in2", title: "Database maintenance window", status: "Monitoring", time: "Today, 03:00 – 04:00", detail: "Planned read-replica failover executed successfully. Monitoring post-failover." },
  { id: "in3", title: "Telephony brief dip", status: "Investigating", time: "Today, 06:20", detail: "A short increase in call setup latency was observed. Investigating network provider path." },
];

export default function SystemStatusPage() {
  const { data } = useQuery({ queryKey: ["system-status"], queryFn: fetchSystemStatus });
  const services: SystemServiceStatus[] = data ?? mockSystemStatus;

  const allOperational = services.every((s) => s.status === "operational");
  const uptime = 99.98;

  return (
    <>
      <PageHeader
        title="System Status"
        description="Live status of all systems powering your AI Front Desk."
      />

      {/* Overall hero */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl",
                allOperational ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              )}
            >
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{allOperational ? "All systems operational" : "Some systems degraded"}</h3>
                <StatusBadge variant={allOperational ? "success" : "warning"}>{allOperational ? "Operational" : "Degraded"}</StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">
                {allOperational
                  ? "Every service is running normally."
                  : "One or more services are experiencing issues."}
              </p>
            </div>
          </div>
          <div className="flex gap-6 pr-2 text-right">
            <div>
              <p className="text-2xl font-bold">{uptime}%</p>
              <p className="text-xs text-muted-foreground">Uptime (90 days)</p>
            </div>
            <div>
              <p className="text-2xl font-bold">100%</p>
              <p className="text-xs text-muted-foreground">Today&apos;s uptime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming maintenance */}
      <SectionCard className="border-amber-200 bg-amber-50/40">
        <SectionHeader title="Maintenance window" description="Scheduled maintenance" action={<StatusBadge variant="warning">Upcoming</StatusBadge>} />
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-amber-600" />
          <span className="font-medium">Database upgrades</span>
          <span className="text-muted-foreground">Sunday, 2:00 AM – 3:00 AM (WAT) · No downtime expected</span>
        </div>
      </SectionCard>

      {/* Services grid */}
      <SectionHeader title="Services" description="Individual service health" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((s) => {
          const meta = serviceMeta[s.name] ?? { icon: Server, region: "Unknown", description: s.name };
          const Icon = meta.icon;
          return (
            <div key={s.name} className="rounded-xl border border-border bg-card p-5 shadow-card">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{meta.region}</p>
                  </div>
                </div>
                <StatusBadge variant={statusVariant[s.status] ?? "secondary"}>
                  <span className="capitalize">{s.status}</span>
                </StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">{meta.description}</p>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground tabular-nums">{s.uptime}</span> uptime
                </span>
                <span className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground tabular-nums">{s.latency}ms</span> latency
                </span>
                <span className={cn("text-xs", s.incidents > 0 ? "text-amber-600" : "text-muted-foreground")}>
                  {s.incidents} incident{s.incidents === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Incidents / history */}
      <SectionHeader title="Status history" description="Recent incidents and events" />
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <ul className="divide-y divide-border">
          {incidents.map((inc) => {
            const Icon =
              inc.status === "Resolved" ? CircleCheckBig : inc.status === "Monitoring" ? TriangleAlert : CircleAlert;
            const tone = inc.status === "Resolved" ? "text-emerald-600" : inc.status === "Monitoring" ? "text-amber-600" : "text-rose-600";
            const variant = inc.status === "Resolved" ? "success" : inc.status === "Monitoring" ? "warning" : "destructive";
            return (
              <li key={inc.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
                <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", tone)} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{inc.title}</p>
                    <StatusBadge variant={variant}>{inc.status}</StatusBadge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{inc.time}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{inc.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Wrench className="h-3.5 w-3.5" />
        Data refreshed every 60 seconds. Times shown in your workspace timezone (WAT).
      </div>
    </>
  );
}
