"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { fetchCalls } from "@/services";
import { StatusBadge } from "@/components/features/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";

const intentStyles: Record<string, string> = {
  reservation: "bg-primary/10 text-primary",
  complaint: "bg-rose-50 text-rose-700",
  question: "bg-violet-50 text-violet-700",
  appointment: "bg-emerald-50 text-emerald-700",
  cancellation: "bg-rose-50 text-rose-700",
};

export function RecentConversations() {
  const { data, isLoading } = useQuery({ queryKey: ["calls"], queryFn: fetchCalls });
  const [query, setQuery] = useState("");
  const filtered = (data ?? []).filter((c) =>
    c.callerNumber.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
      <div className="flex flex-col justify-between gap-3 border-b px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-semibold">Recent Conversations</h3>
          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            {filtered.length} results
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-48 rounded-lg border border-input bg-muted py-1.5 pl-8 pr-3 text-sm focus:bg-card focus:outline-none"
            />
          </div>
          <button className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-accent">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        {/* Mobile card view */}
        <ul className="divide-y divide-border md:hidden">
          {isLoading ? (
            <li><Skeleton className="h-20 w-full" /></li>
          ) : (
            filtered.slice(0, 5).map((c) => (
              <li key={c.id} className="space-y-2 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{c.callerNumber}</p>
                  <StatusBadge className={`capitalize ${intentStyles[c.intent] ?? "bg-accent"}`}>
                    {c.intent}
                  </StatusBadge>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{c.date.replace("T", " ").slice(5, 16)}</span>
                  <span className="tabular-nums">{c.duration}</span>
                  <span className="capitalize">{c.outcome ?? "—"}</span>
                  <span className="font-medium text-emerald-700">{c.aiOrHuman}</span>
                  <span className="font-semibold text-foreground">
                    {c.revenue !== 0 ? formatCurrency(c.revenue) : "—"}
                  </span>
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
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Intent</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Outcome</th>
              <th className="px-5 py-3">AI/Human</th>
              <th className="px-5 py-3">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={7}><Skeleton className="h-16 w-full" /></td></tr>
            ) : (
              filtered.slice(0, 5).map((c) => (
                <tr key={c.id} className="cursor-pointer hover:bg-accent/40">
                  <td className="px-5 py-3.5 font-medium">{c.callerNumber}</td>
                  <td className="px-5 py-3.5 text-sm text-muted-foreground">{c.date.replace("T", " ").slice(5, 16)}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge className={`capitalize ${intentStyles[c.intent] ?? "bg-accent"}`}>
                      {c.intent}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3.5 text-sm tabular-nums text-muted-foreground">{c.duration}</td>
                  <td className="px-5 py-3.5 text-sm capitalize text-muted-foreground">{c.outcome ?? "—"}</td>
                  <td className="px-5 py-3.5 text-xs font-medium text-emerald-700">{c.aiOrHuman}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold">
                    {c.revenue !== 0 ? formatCurrency(c.revenue) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
