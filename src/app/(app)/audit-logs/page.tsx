"use client";

import { Fragment, useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAuditLogs } from "@/services";
import { initials } from "@/lib/format";
import type { AuditLog } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard } from "@/components/features/section";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const CATEGORY_OPTIONS = ["All categories", "AI", "Reservations", "Integrations", "Team", "Phone Numbers", "Security"];

const ENRICHED: (AuditLog & { severity: "info" | "success" | "warning" | "critical"; category: string; userAgent: string })[] = [
  { id: "al1", timestamp: "Today, 09:00", user: "Eleanor Adeyemi", action: "AI configuration changed", resource: "AI Receptionist", location: "Main Branch", ip: "102.89.45.12", result: "success", severity: "info", category: "AI", userAgent: "Chrome 126 · Windows" },
  { id: "al2", timestamp: "Today, 08:42", user: "David Okafor", action: "Reservation cancelled", resource: "Reservation #R6", location: "Main Branch", ip: "102.89.45.13", result: "success", severity: "info", category: "Reservations", userAgent: "Chrome 126 · Windows" },
  { id: "al3", timestamp: "Yesterday, 23:10", user: "System", action: "Prompt published", resource: "Conversation Flow v4", location: "—", ip: "—", result: "success", severity: "info", category: "AI", userAgent: "System" },
  { id: "al4", timestamp: "Yesterday, 21:05", user: "Sarah Johnson", action: "User invited", resource: "Team Member", location: "Hotel", ip: "102.89.45.20", result: "success", severity: "info", category: "Team", userAgent: "Chrome 126 · Mac" },
  { id: "al5", timestamp: "Yesterday, 18:30", user: "Eleanor Adeyemi", action: "Integration connected", resource: "WhatsApp Business", location: "All", ip: "102.89.45.12", result: "success", severity: "info", category: "Integrations", userAgent: "Chrome 126 · Windows" },
  { id: "al6", timestamp: "Yesterday, 15:22", user: "David Okafor", action: "Phone number modified", resource: "+234 803 000 1122", location: "Main Branch", ip: "102.89.45.13", result: "success", severity: "info", category: "Phone Numbers", userAgent: "Chrome 126 · Windows" },
  { id: "al7", timestamp: "Yesterday, 11:40", user: "Michael Obi", action: "Login denied (invalid creds)", resource: "Session", location: "Main Branch", ip: "41.58.200.11", result: "denied", severity: "warning", category: "Security", userAgent: "Firefox 127 · Linux" },
  { id: "al8", timestamp: "Yesterday, 08:12", user: "System", action: "Billing charge processed", resource: "Invoice INV4", location: "—", ip: "—", result: "failed", severity: "critical", category: "Payments", userAgent: "System" },
  { id: "al9", timestamp: "2 days ago, 16:30", user: "Eleanor Adeyemi", action: "Permission matrix updated", resource: "Roles", location: "All", ip: "102.89.45.12", result: "success", severity: "info", category: "Security", userAgent: "Chrome 126 · Windows" },
  { id: "al10", timestamp: "2 days ago, 14:05", user: "Sarah Johnson", action: "Message template created", resource: "SMS Template", location: "Hotel", ip: "102.89.45.20", result: "success", severity: "info", category: "Messaging", userAgent: "Chrome 126 · Mac" },
];

const severityVariant: Record<string, "default" | "success" | "warning" | "destructive"> = {
  info: "default",
  success: "success",
  warning: "warning",
  critical: "destructive",
};

const TIME_OPTIONS = ["All time", "Today", "Last 7 days", "Last 30 days", "Last 90 days"];

const pageSize = 6;

export default function AuditLogsPage() {
  useQuery({ queryKey: ["audit-logs"], queryFn: fetchAuditLogs });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [timeRange, setTimeRange] = useState("All time");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = ENRICHED;
    if (category !== "All categories") list = list.filter((l) => l.category === category);
    if (search) {
      list = list.filter((l) =>
        `${l.user} ${l.action} ${l.resource} ${l.ip}`.toLowerCase().includes(search.toLowerCase())
      );
    }
    return list;
  }, [search, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const rows = filtered.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Track changes and activity across your workspace."
      />

      <SectionCard className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search actor, action, resource..." className="pl-8" />
          </div>
          <Select value={category} onValueChange={(v) => { setCategory(v ?? "All categories"); setPage(0); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORY_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v ?? "All time")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TIME_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </SectionCard>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Date/Time</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">IP / User agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((log) => {
                const sev = severityVariant[log.severity] ?? "default";
                return (
                  <Fragment key={log.id}>
                    <tr className="cursor-pointer hover:bg-accent/40" onClick={() => setOpenId(openId === log.id ? null : log.id)}>
                      <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{log.timestamp}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-xs">{initials(log.user)}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{log.user}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">{log.action}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{log.resource}</td>
                      <td className="px-4 py-3">
                        <StatusBadge variant={sev}>{log.severity}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{log.category}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{log.ip}</td>
                    </tr>
                    {openId === log.id && (
                      <tr className="bg-muted/30">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                            <div><p className="text-xs text-muted-foreground">Location</p><p className="font-medium">{log.location}</p></div>
                            <div><p className="text-xs text-muted-foreground">Category</p><p className="font-medium">{log.category}</p></div>
                            <div><p className="text-xs text-muted-foreground">IP address</p><p className="font-medium">{log.ip}</p></div>
                            <div><p className="text-xs text-muted-foreground">User agent</p><p className="font-medium">{log.userAgent}</p></div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <span className="text-xs text-muted-foreground">
            Showing {rows.length} of {filtered.length} logs
          </span>
          <div className="flex gap-1.5">
            <button
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40"
              disabled={current === 0}
              onClick={() => setPage(Math.max(0, current - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="inline-flex items-center px-2 text-xs text-muted-foreground">{current + 1} / {pageCount}</span>
            <button
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40"
              disabled={current >= pageCount - 1}
              onClick={() => setPage(Math.min(pageCount - 1, current + 1))}
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
