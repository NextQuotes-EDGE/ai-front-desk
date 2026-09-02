"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchCalls } from "@/services";
import { mockCalls } from "@/lib/mock-data";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { CallStatus } from "@/components/features/call-status";
import { SectionCard } from "@/components/features/section";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const dateOptions = ["Today", "7d", "30d"];
const intentOptions = ["All intents", "reservation", "complaint", "question", "appointment", "cancellation", "pricing"];
const locationOptions = ["All locations", "Main Branch", "Hotel", "Downtown Café"];
const outcomeOptions = ["All outcomes", "booked", "answered", "escalated", "cancelled", "scheduled", "callback"];
const sentimentOptions = ["All sentiment", "positive", "neutral", "negative"];
const languageOptions = ["All languages", "English"];

const outcomeVariant: Record<string, "success" | "default" | "warning" | "destructive" | "violet"> = {
  booked: "success",
  scheduled: "success",
  answered: "default",
  escalated: "destructive",
  cancelled: "warning",
  callback: "violet",
};

export default function CallsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["calls"], queryFn: fetchCalls });
  const calls = data ?? mockCalls;

  const [date, setDate] = useState("30d");
  const [location, setLocation] = useState("All locations");
  const [intent, setIntent] = useState("All intents");
  const [outcome, setOutcome] = useState("All outcomes");
  const [sentiment, setSentiment] = useState("All sentiment");
  const [language, setLanguage] = useState("All languages");
  const [search, setSearch] = useState("");

  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const days = date === "Today" ? 1 : date === "7d" ? 7 : 30;
    const cutoff = now - days * 86400000;
    return calls.filter((c) => {
      if (new Date(c.date).getTime() < cutoff) return false;
      if (location !== "All locations" && c.locationName !== location) return false;
      if (intent !== "All intents" && c.intent !== intent) return false;
      if (outcome !== "All outcomes" && c.outcome !== outcome) return false;
      if (sentiment !== "All sentiment" && c.sentiment !== sentiment) return false;
      if (language !== "All languages" && c.language !== language) return false;
      if (search && !(`${c.callerName ?? c.callerNumber} ${c.callerNumber}`.toLowerCase().includes(search.toLowerCase())))
        return false;
      return true;
    });
  }, [calls, date, location, intent, outcome, sentiment, language, search, now]);

  const rows = filtered.slice(0, 6) as typeof calls;

  return (
    <>
      <PageHeader
        title="Call History"
        description="Browse and search past conversations handled by your AI front desk."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Export Calls
          </button>
        }
      />

      {/* Filter bar */}
      <SectionCard className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={date} onValueChange={(v) => setDate(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {dateOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={location} onValueChange={(v) => setLocation(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {locationOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={intent} onValueChange={(v) => setIntent(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {intentOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={outcome} onValueChange={(v) => setOutcome(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {outcomeOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sentiment} onValueChange={(v) => setSentiment(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {sentimentOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={language} onValueChange={(v) => setLanguage(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {languageOptions.map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search caller or number..."
              className="pl-8"
            />
          </div>
        </div>
      </SectionCard>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Caller</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Intent</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">AI/Human</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={8}><Skeleton className="h-16 w-full" /></td></tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No calls match your filters.
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr key={c.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <Link href={`/calls/${c.id}`} className="text-sm font-medium hover:text-primary">
                        {c.callerName ?? c.callerNumber}
                      </Link>
                      <div className="text-xs text-muted-foreground">{c.callerNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{formatDateTime(c.date)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant="default" className="capitalize">{c.intent}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{c.duration}</td>
                    <td className="px-4 py-3">
                      {c.outcome && (
                        <StatusBadge variant={outcomeVariant[c.outcome] ?? "default"} className="capitalize">
                          {c.outcome}
                        </StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{c.aiOrHuman}</td>
                    <td className={cn("px-4 py-3 text-sm font-medium tabular-nums", c.revenue > 0 ? "text-emerald-600" : c.revenue < 0 ? "text-rose-600" : "text-muted-foreground")}>
                      {c.revenue === 0 ? "â€”" : formatCurrency(c.revenue)}
                    </td>
                    <td className="px-4 py-3"><CallStatus status={c.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <span className="text-xs text-muted-foreground">
            Showing {rows.length} of {filtered.length} calls
          </span>
          <div className="flex gap-1.5">
            <button className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40">
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40">
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

