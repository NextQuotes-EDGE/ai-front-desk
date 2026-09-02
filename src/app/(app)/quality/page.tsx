"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Star,
  MessageSquare,
  Lightbulb,
  AlertTriangle,
  Plus,
  ChevronDown,
  BadgeCheck,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics, fetchCalls } from "@/services";
import { mockCalls } from "@/lib/mock-data";
import { formatDateTime } from "@/lib/format";
import { toast } from "sonner";
import { PageHeader } from "@/components/features/page-header";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { StatusBadge } from "@/components/features/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const qualityBreakdownConfig = [
  { label: "Accuracy", score: 95 },
  { label: "Tone", score: 91 },
  { label: "Speed", score: 88 },
  { label: "Customer Satisfaction", score: 92 },
  { label: "Call Quality", score: 90 },
  { label: "Flow Adherence", score: 86 },
];

const drivers = [
  {
    label: "Improved flow adherence",
    detail: "Callers reaching the correct booking step in fewer turns.",
    impact: "+2.1",
    positive: true,
  },
  {
    label: "Better tone on escalations",
    detail: "AI now apologizes and offers alternatives before transferring.",
    impact: "+0.8",
    positive: true,
  },
  {
    label: "Slower response on pricing",
    detail: "Lookup latency increased on pricing intents this week.",
    impact: "-0.6",
    positive: false,
  },
  {
    label: "Extra menu turns",
    detail: "More confirmation loops on reservation_intent than last week.",
    impact: "-0.9",
    positive: false,
  },
];

const recentQualityCalls = [
  { id: "c1", caller: "Adaeze Okonkwo", snippet: "Booked a table for four tonight. Followed the flow cleanly.", score: 98, tone: "high" },
  { id: "c4", caller: "+234 813 456 7332", snippet: "Scheduled a spa appointment without extra prompting.", score: 96, tone: "high" },
  { id: "c6", caller: "+234 709 321 5544", snippet: "Missed call; callback scheduled automatically.", score: 88, tone: "mid" },
  { id: "c2", caller: "+234 901 555 1887", snippet: "Escalated a complaint; flow adherence dipped mid-call.", score: 61, tone: "low" },
];

const feedbackRows = [
  { id: "fb1", rating: "5", comment: "Hassle-free booking, didn't need to repeat myself.", date: "Today, 09:20", status: "published" },
  { id: "fb2", rating: "4", comment: "Amara was quick but repeated the date back too many times.", date: "Today, 08:45", status: "published" },
  { id: "fb3", rating: "3", comment: "Couldn't answer an availability question for a big group.", date: "Yesterday, 21:10", status: "review" },
  { id: "fb4", rating: "5", comment: "Lovely, polite and sorted our suite upgrade on the spot.", date: "Yesterday, 18:32", status: "published" },
  { id: "fb5", rating: "2", comment: "Didn't recognize we're VIPs and quoted standard rates.", date: "2 days ago", status: "review" },
];

const improvementSuggestions = [
  {
    title: "Improve flow adherence for reservation_intent",
    detail: "Reservation calls take ~2 extra turns before confirming. Tighten the confirmation loop to reduce friction.",
    intent: "reservation",
    impact: "Highest",
  },
  {
    title: "Add FAQ about group bookings",
    detail: "Group-size pricing questions frequently fall to a human. Add a knowledge doc covering groups over 6.",
    intent: "pricing",
    impact: "High",
  },
  {
    title: "Handle VIP detection earlier",
    detail: "Customers flagged as VIP receive standard messaging. Detect loyalty status before quoting rates.",
    intent: "other",
    impact: "Medium",
  },
  {
    title: "Clarify late-checkout policy",
    detail: "Late-checkout answers vary by call. Add a single source of truth in the knowledge base.",
    intent: "question",
    impact: "Medium",
  },
];

const hardToHandle = [
  { id: "h1", intent: "Complaint + urgent", reason: "Anger detection triggers but follow-up is generic.", calls: 64 },
  { id: "h2", intent: "Group booking > 6", reason: "Pricing cross-check unavailable to the AI.", calls: 38 },
  { id: "h3", intent: "Payment / deposit", reason: "Payment flow not configured for phone.", calls: 26 },
  { id: "h4", intent: "Unrecognized caller", reason: "Low confidence with no customer profile match.", calls: 21 },
  { id: "h5", intent: "Multi-part question", reason: "AI answers the first part and drops the rest.", calls: 18 },
];

function scoreColor(score: number) {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 75) return "bg-amber-400";
  return "bg-rose-400";
}

function scoreVariant(score: number) {
  if (score >= 90) return "success" as const;
  if (score >= 75) return "warning" as const;
  return "destructive" as const;
}

function OverviewTab() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const total = data?.quality?.total ?? 92.4;
  const max = data?.quality?.max ?? 100;

  return (
    <div className="space-y-4">
      <SectionCard>
        <SectionHeader title="Quality score breakdown" description="Weighted components of the overall score" />
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-4">
            {qualityBreakdownConfig.map((b) => (
              <div key={b.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{b.label}</span>
                  <span className="font-semibold tabular-nums">{b.score}</span>
                </div>
                <div className="h-2.5 rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", scoreColor(b.score))} style={{ width: `${b.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard>
        <SectionHeader title="What's driving changes" description={total !== 0 ? `Current score ${total} / ${max}` : undefined} />
        <ul className="space-y-3">
          {drivers.map((d) => (
            <li key={d.label} className="flex items-start gap-3">
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  d.positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                )}
              >
                {d.positive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{d.label}</p>
                  <span className={cn("text-sm font-semibold", d.positive ? "text-emerald-600" : "text-rose-600")}>
                    {d.impact}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{d.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Recent high & low quality calls" description="Sample calls that shaped the current score" />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Caller</th>
                <th className="px-4 py-3">Snippet</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Band</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentQualityCalls.map((c) => (
                <tr key={c.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3 text-sm font-medium">{c.caller}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{c.snippet}</td>
                  <td className="px-4 py-3">
                    <div className="flex w-32 items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-muted">
                        <div className={cn("h-full rounded-full", scoreColor(c.score))} style={{ width: `${c.score}%` }} />
                      </div>
                      <span className="w-8 text-right text-sm font-semibold tabular-nums">{c.score}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={scoreVariant(c.score)}>
                      {c.tone === "high" ? "High" : c.tone === "mid" ? "Average" : "Low"}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function ScoresTab() {
  const { data, isLoading } = useQuery({ queryKey: ["calls"], queryFn: fetchCalls });
  const calls = (data ?? mockCalls).filter((c) => c.confidence > 0);
  const [showScored, setShowScored] = useState(true);

  const sorted = useMemo(() => {
    const list = showScored ? calls : (data ?? mockCalls);
    return [...list].sort((a, b) => b.confidence - a.confidence);
  }, [calls, showScored, data]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {calls.length} of {(data ?? mockCalls).length} calls have an auto quality score.
        </p>
        <Button variant="outline" size="sm" onClick={() => setShowScored((v) => !v)}>
          <BadgeCheck className="h-3.5 w-3.5" />
          {showScored ? "Showing scored only" : "Showing all calls"}
        </Button>
      </div>

      <SectionCard className="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Caller</th>
                <th className="px-4 py-3">Intent</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Quality Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Rating Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6}><Skeleton className="h-16 w-full" /></td></tr>
              ) : sorted.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No scored calls available.
                  </td>
                </tr>
              ) : (
                sorted.map((c) => {
                  const score = Math.round(c.confidence * 100);
                  return (
                    <tr key={c.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3 text-sm font-medium">{c.callerName ?? c.callerNumber}</td>
                      <td className="px-4 py-3">
                        <StatusBadge variant="default" className="capitalize">{c.intent}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{formatDateTime(c.date)}</td>
                      <td className="px-4 py-3">
                        <div className="flex w-40 items-center gap-2">
                          <div className="h-2 flex-1 rounded-full bg-muted">
                            <div className={cn("h-full rounded-full", scoreColor(score))} style={{ width: `${score}%` }} />
                          </div>
                          <span className="w-8 text-right text-sm font-semibold tabular-nums">{score}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          variant={c.status === "completed" ? "success" : c.status === "handling" ? "default" : "warning"}
                          className="capitalize"
                        >
                          {c.status}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant="violet">Auto</StatusBadge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function HumanFeedbackTab() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <SectionCard>
      <SectionHeader title="Human feedback" description="Ratings and comments left on calls" />
      <div className="space-y-2">
        {feedbackRows.map((f) => (
          <div key={f.id} className="rounded-lg border border-border">
            <button
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-accent/40"
              onClick={() => setOpen(open === f.id ? null : f.id)}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Star className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Rated {f.rating} / 5</span>
                  <span className="text-xs text-muted-foreground">· {f.date}</span>
                </div>
                <p className="truncate text-sm text-muted-foreground">{f.comment}</p>
              </div>
              <StatusBadge variant={f.status === "published" ? "success" : "warning"}>{f.status}</StatusBadge>
              <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open === f.id && "rotate-180")} />
            </button>
            {open === f.id && (
              <div className="border-t bg-muted/20 px-4 py-3">
                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {f.comment}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function ImprovementTab() {
  const addToKnowledge = (title: string) => {
    toast.success(`Added to knowledge base`, { description: `${title} is queued for review.` });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {improvementSuggestions.map((s) => (
          <div key={s.title} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Lightbulb className="h-4 w-4" />
              </div>
              <StatusBadge variant="warning" className="capitalize">{s.intent}</StatusBadge>
              <span className="ml-auto text-[11px] font-semibold text-muted-foreground">Impact: {s.impact}</span>
            </div>
            <h4 className="text-sm font-semibold">{s.title}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
            <button
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              onClick={() => addToKnowledge(s.title)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add to Knowledge
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function HardToHandleTab() {
  const review = (id: string) => {
    toast.info(`Review flagged`, { description: `Edge case ${id} opened for manual review.` });
  };

  return (
    <SectionCard>
      <SectionHeader
        title="Hard to handle"
        description="Intents and edge cases flagged as difficult for the AI to resolve"
      />
      <div className="space-y-2">
        {hardToHandle.map((h) => (
          <div key={h.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{h.intent}</p>
              <p className="text-xs text-muted-foreground">{h.reason}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {h.calls} calls
              </span>
              <Button variant="outline" size="sm" onClick={() => review(h.id)}>
                Review
              </Button>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export default function QualityPage() {
  const { data, isLoading } = useQuery({ queryKey: ["analytics"], queryFn: fetchAnalytics });
  const total = data?.quality?.total ?? 92.4;

  const headerCards = [
    {
      label: "Overall Quality Score",
      big: total,
      sub: `of ${data?.quality?.max ?? 100}`,
      tone: "primary",
      delta: "+0.8",
      trend: "up" as const,
    },
    {
      label: "Top Performer",
      big: "Call #c1",
      sub: "Adaeze Okonkwo · 98",
      tone: "green",
      delta: "+2.1",
      trend: "up" as const,
    },
    {
      label: "Bottom Performer",
      big: "Call #c2",
      sub: "Escalated complaint · 61",
      tone: "rose",
      delta: "-3.4",
      trend: "down" as const,
    },
    {
      label: "Today's Change",
      big: "+0.8",
      sub: "vs. yesterday (92.4)",
      tone: "green",
      delta: "2 scored",
      trend: "up" as const,
    },
  ];

  return (
    <>
      <PageHeader
        title="AI Quality Center"
        description="Review quality scores, human feedback, and improvement opportunities."
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {headerCards.map((c) => (
            <div key={c.label} className="rounded-xl border border-border bg-card p-5 shadow-card">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">{c.label}</p>
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold",
                    c.trend === "up" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                  )}
                >
                  {c.trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {c.delta}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <p
                  className={cn(
                    "text-2xl font-bold tracking-tight",
                    c.tone === "green" && "text-emerald-600",
                    c.tone === "rose" && "text-rose-600"
                  )}
                >
                  {c.big}
                </p>
                {c.tone === "primary" && <p className="text-xs text-muted-foreground">{c.sub}</p>}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{c.sub}</p>
            </div>
          ))}
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="scores">Scores</TabsTrigger>
          <TabsTrigger value="feedback">Human Feedback</TabsTrigger>
          <TabsTrigger value="improvement">Improvement</TabsTrigger>
          <TabsTrigger value="hard">Hard to Handle</TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <TabsContent value="overview"><OverviewTab /></TabsContent>
          <TabsContent value="scores"><ScoresTab /></TabsContent>
          <TabsContent value="feedback"><HumanFeedbackTab /></TabsContent>
          <TabsContent value="improvement"><ImprovementTab /></TabsContent>
          <TabsContent value="hard"><HardToHandleTab /></TabsContent>
        </div>
      </Tabs>
    </>
  );
}
