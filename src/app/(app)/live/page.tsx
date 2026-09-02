"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Phone, Headphones, CalendarClock, AlertTriangle, ArrowRight, Timer, MapPin, User } from "lucide-react";
import { mockCalls } from "@/lib/mock-data";
import type { CallIntent } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { CallStatus } from "@/components/features/call-status";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { cn } from "@/lib/utils";

const liveStatuses = ["handling", "escalating", "waiting", "transferring"] as const;

const queuedRows = [
  { id: "q1", caller: "Chinedu Obi", phone: "+234 810 555 7332", intent: "reservation" as CallIntent, wait: "00:42", location: "Main Branch" },
  { id: "q2", caller: "Ruth Adeyemi", phone: "+234 802 444 9102", intent: "pricing" as CallIntent, wait: "01:18", location: "Hotel" },
  { id: "q3", caller: "Yusuf Ibrahim", phone: "+234 705 222 8841", intent: "appointment" as CallIntent, wait: "02:05", location: "Main Branch" },
  { id: "q4", caller: "Priya Nair", phone: "+234 909 777 3010", intent: "question" as CallIntent, wait: "00:57", location: "Downtown Café" },
];

const callbackRows = [
  { id: "cb1", caller: "Adaeze Okonkwo", phone: "+234 803 123 4221", reason: "Missed reservation enquiry", scheduled: "Today, 12:30 PM", status: "scheduled" },
  { id: "cb2", caller: "Fred Okafor", phone: "+234 908 331 5520", reason: "Pricing question", scheduled: "Today, 1:00 PM", status: "scheduled" },
  { id: "cb3", caller: "Sara Yusuf", phone: "+234 701 888 4420", reason: "Complaint follow-up", scheduled: "Today, 2:15 PM", status: "due" },
  { id: "cb4", caller: "Emeka Chukwu", phone: "+234 813 224 9911", reason: "VIP booking update", scheduled: "Tomorrow, 10:00 AM", status: "scheduled" },
];

const statCards = [
  { label: "Active Calls", value: "4", icon: Phone, tone: "text-emerald-600" },
  { label: "In Queue", value: "4", icon: Headphones, tone: "text-amber-600" },
  { label: "Callbacks Due", value: "32", icon: CalendarClock, tone: "text-violet-600" },
  { label: "Escalations", value: "1", icon: AlertTriangle, tone: "text-rose-600" },
];

const intentVariant: Record<string, "default" | "success" | "warning" | "destructive" | "violet"> = {
  reservation: "success",
  complaint: "destructive",
  appointment: "violet",
  question: "default",
  pricing: "warning",
};

export default function LivePage() {
  return (
    <Suspense fallback={null}>
      <LivePageContent />
    </Suspense>
  );
}

function LivePageContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "live";

  const activeCalls = useMemo(
    () => mockCalls.filter((c) => (liveStatuses as readonly string[]).includes(c.status)),
    []
  );

  const actions = (
    <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
      View Live Operations
    </button>
  );

  return (
    <>
      <PageHeader
        title="Live Operations"
        description="Monitor active calls, queue, and upcoming callbacks across your locations."
        actions={actions}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <div className="mb-2 flex items-center gap-2">
              <s.icon className={cn("h-4 w-4", s.tone)} />
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 rounded-lg bg-muted p-[3px] w-fit">
        {(["live", "queue", "callbacks"] as const).map((t) => (
          <Link
            key={t}
            href={`/live?tab=${t}`}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors",
              tab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t === "live" ? "Active Calls" : t}
          </Link>
        ))}
      </div>

      {tab === "callbacks" ? (
        <SectionCard>
          <SectionHeader title="Callbacks" description="Scheduled and due callback requests" />
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/50">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Caller</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Scheduled</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {callbackRows.map((cb) => (
                  <tr key={cb.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{cb.caller}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{cb.phone}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{cb.reason}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{cb.scheduled}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={cb.status === "due" ? "warning" : "default"}>
                        <span className="capitalize">{cb.status}</span>
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                        Call Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : (
        <SectionCard>
          <SectionHeader
            title={tab === "queue" ? "Call Queue" : "Active Calls"}
            description={tab === "queue" ? "Callers waiting to be answered" : "Calls currently being handled or triaged"}
          />

          {tab === "queue" && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Caller</th>
                    <th className="px-4 py-3">Intent</th>
                    <th className="px-4 py-3">Wait Time</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {queuedRows.map((q) => (
                    <tr key={q.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium">{q.caller}</div>
                        <div className="text-xs text-muted-foreground">{q.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant="default" className="capitalize">{q.intent}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Timer className="h-3.5 w-3.5" />
                          {q.wait}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {q.location}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                          Answer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "live" && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Caller</th>
                    <th className="px-4 py-3">Intent</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">AI Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {activeCalls.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        No active calls right now.
                      </td>
                    </tr>
                  ) : (
                    activeCalls.map((c) => (
                      <tr key={c.id} className="hover:bg-accent/40">
                        <td className="px-4 py-3">
                          <Link href={`/live/${c.id}`} className="group flex items-center gap-2 text-sm font-medium hover:text-primary">
                            <span>{c.callerName ?? c.callerNumber}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                          </Link>
                          <div className="text-xs text-muted-foreground">{c.callerNumber}</div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge variant={intentVariant[c.intent] ?? "default"} className="capitalize">{c.intent}</StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{c.locationName}</td>
                        <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{c.duration}</td>
                        <td className="px-4 py-3"><CallStatus status={c.status} /></td>
                        <td className="px-4 py-3">
                          {c.status === "escalating" ? (
                            <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                              Take Over
                            </button>
                          ) : (
                            <Link
                              href={`/live/${c.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                            >
                              <User className="h-3.5 w-3.5" />
                              View
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}
    </>
  );
}
