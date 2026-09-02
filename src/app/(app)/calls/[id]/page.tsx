"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Play,
  Check,
  PhoneCall,
  Send,
  User,
  Mail,
  Phone,
  CalendarClock,
  FileText,
  ShieldHalf,
} from "lucide-react";
import { mockCalls } from "@/lib/mock-data";
import { initials, maskPhone, formatCurrency, formatDateTime } from "@/lib/format";
import type { Call, TranscriptSegment } from "@/types";
import { CallStatus } from "@/components/features/call-status";
import { StatusBadge } from "@/components/features/status-badge";
import { PageHeader } from "@/components/features/page-header";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TranscriptView } from "@/components/features/transcript-view";
import { CallTimeline } from "@/components/features/call-timeline";
import { cn } from "@/lib/utils";

function buildFallbackTranscript(call: Call): TranscriptSegment[] {
  const fallbacks: Record<string, TranscriptSegment[]> = {
    appointment: [
      { id: "f1", speaker: "ai", text: "Welcome to Grand Meridian. How may I assist you today?", timestamp: "10:00:02", confidence: 0.99 },
      { id: "f2", speaker: "caller", text: "I'd like to book a spa treatment for this week.", timestamp: "10:00:09", intent: "appointment", confidence: 0.92 },
      { id: "f3", speaker: "ai", text: "Of course. I've found available slots. Shall I schedule a Full Body Massage at 3 PM tomorrow?", timestamp: "10:00:18", toolCall: "check_availability", confidence: 0.9 },
      { id: "f4", speaker: "caller", text: "Yes, that works for me.", timestamp: "10:00:25", confidence: 0.97 },
      { id: "f5", speaker: "ai", text: "Your appointment is confirmed for tomorrow at 3 PM.", timestamp: "10:00:32", toolCall: "create_appointment", confidence: 0.95 },
    ],
    cancellation: [
      { id: "f1", speaker: "ai", text: "Thank you for calling Grand Meridian. How can I help you today?", timestamp: "12:10:01", confidence: 0.99 },
      { id: "f2", speaker: "caller", text: "I need to cancel my table reservation for tonight.", timestamp: "12:10:07", intent: "cancellation", confidence: 0.96 },
      { id: "f3", speaker: "ai", text: "I've cancelled your reservation for tonight. You won't be charged any fee.", timestamp: "12:10:16", toolCall: "cancel_reservation", confidence: 0.94 },
    ],
    pricing: [
      { id: "f1", speaker: "ai", text: "Hi, thank you for calling. How can I help today?", timestamp: "13:00:00", confidence: 0.99 },
      { id: "f2", speaker: "caller", text: "How much is a deluxe room for the weekend?", timestamp: "13:00:06", intent: "pricing", confidence: 0.95 },
      { id: "f3", speaker: "ai", text: "A deluxe room is ₦65,000 per night. Would you like me to check availability?", timestamp: "13:00:14", toolCall: "check_availability", confidence: 0.93 },
    ],
  };

  const key = (["appointment", "cancellation", "pricing"] as const).find((k) => call.intent === k);
  if (key) return fallbacks[key];

  return [
    { id: "f1", speaker: "ai", text: "Welcome to Grand Meridian. How may I assist you today?", timestamp: "10:00:02", confidence: 0.99 },
    { id: "f2", speaker: "caller", text: `I'm calling about ${call.intent}.`, timestamp: "10:00:08", intent: call.intent, confidence: 0.9 },
    { id: "f3", speaker: "ai", text: "I understand. Let me help you with that right away.", timestamp: "10:00:14", confidence: 0.88 },
  ];
}

export default function CallDetailPage() {
  const params = useParams<{ id: string }>();
  const callId = params?.id ?? "";
  const call = mockCalls.find((c) => c.id === callId);

  if (!call) {
    return (
      <PageHeader
        title="Call not found"
        description={`No call exists with the id "${callId}".`}
        actions={
          <Link href="/calls" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
            ← Back to Calls
          </Link>
        }
      />
    );
  }

  const transcript = call.transcript.length > 0 ? call.transcript : buildFallbackTranscript(call);
  const callerName = call.callerName ?? call.callerNumber;

  const outcomeVariant: Record<string, "success" | "default" | "warning" | "destructive" | "violet"> = {
    booked: "success",
    scheduled: "success",
    answered: "default",
    escalated: "destructive",
    cancelled: "warning",
    callback: "violet",
  };

  const sentimentVariant: Record<string, "success" | "default" | "destructive"> = {
    positive: "success",
    neutral: "default",
    negative: "destructive",
  };

  const resolution =
    call.outcome === "booked" || call.outcome === "scheduled"
      ? "Resolved — booking confirmed"
      : call.outcome === "answered"
        ? "Resolved — answered"
        : call.outcome === "escalated"
          ? "Partially resolved — escalated to human"
          : call.outcome === "cancelled"
            ? "Resolved — cancelled as requested"
            : call.outcome === "callback"
              ? "Pending — callback scheduled"
              : "Unresolved";

  const keyFacts = [
    { label: "Caller", value: callerName },
    { label: "Number", value: maskPhone(call.callerNumber) },
    { label: "Intent", value: call.intent },
    { label: "Outcome", value: call.outcome ?? "—" },
    { label: "Date", value: formatDateTime(call.date) },
    { label: "Duration", value: call.duration },
    { label: "AI / Human", value: call.aiOrHuman },
    { label: "Language", value: call.language },
    { label: "Revenue", value: call.revenue === 0 ? "—" : formatCurrency(call.revenue) },
    { label: "Agent", value: call.agent },
    { label: "Location", value: call.locationName },
    { label: "Confidence", value: `${Math.round(call.confidence * 100)}%` },
  ];

  const suggestedActions = [
    { label: "Create callback", icon: CalendarClock },
    { label: "Send follow-up", icon: Send },
    { label: "Send SMS confirmation", icon: Phone },
    { label: "Add note to customer", icon: FileText },
  ];

  const auditRows = [
    { time: "00:00", user: "AI Amara", action: "Call connected and greeted", kind: "system" },
    { time: "00:05", user: "AI Amara", action: `Intent identified: ${call.intent}`, kind: "system" },
    { time: "00:12", user: "AI Amara", action: "Knowledge lookup performed", kind: "system" },
    { time: "00:30", user: "AI Amara", action: `Tool invoked: ${call.toolsUsed[0] ?? "none"}`, kind: "tool" },
    { time: "00:51", user: "AI Amara", action: "Conversation summarized and logged", kind: "system" },
  ];

  return (
    <>
      <PageHeader
        title={callerName}
        description={`Call ${call.id.toUpperCase()} · ${call.locationName} · ${formatDateTime(call.date)}`}
        actions={
          <div className="flex items-center gap-2">
            <CallStatus status={call.status} />
            <Link href="/calls" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
              ← Back to Calls
            </Link>
          </div>
        }
      />

      {/* Summary card */}
      <SectionCard>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <SectionHeader title="Call Summary" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              {call.summary ?? "No summary available for this call."}
            </p>

            {/* Key facts */}
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {keyFacts.map((f) => (
                <div key={f.label}>
                  <span className="text-xs text-muted-foreground">{f.label}</span>
                  <p className="mt-0.5 text-sm font-medium capitalize">{f.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs text-muted-foreground">Intent</span>
              <div className="mt-1">
                <StatusBadge variant="default" className="capitalize">{call.intent}</StatusBadge>
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Outcome</span>
              <div className="mt-1">
                {call.outcome && (
                  <StatusBadge variant={outcomeVariant[call.outcome] ?? "default"} className="capitalize">{call.outcome}</StatusBadge>
                )}
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Revenue</span>
              <p className={cn("mt-0.5 text-sm font-semibold tabular-nums", call.revenue > 0 ? "text-emerald-600" : call.revenue < 0 ? "text-rose-600" : "text-muted-foreground")}>
                {call.revenue === 0 ? "—" : formatCurrency(call.revenue)}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Sentiment</span>
              <div className="mt-1">
                {call.sentiment && (
                  <StatusBadge variant={sentimentVariant[call.sentiment] ?? "default"} className="capitalize">{call.sentiment}</StatusBadge>
                )}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center gap-2">
                <ShieldHalf className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Resolution</span>
              </div>
              <p className="mt-1 text-sm font-medium">{resolution}</p>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="transcript">Transcript</TabsTrigger>
            <TabsTrigger value="recording">Recording</TabsTrigger>
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="tools">Tools</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="audit">Audit</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          <SectionCard>
            <SectionHeader title="Overview" description="What happened on this call" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              {call.summary ?? "No summary available."}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-4">
              {keyFacts.slice(0, 12).map((f) => (
                <div key={f.label}>
                  <span className="text-xs text-muted-foreground">{f.label}</span>
                  <p className="mt-0.5 text-sm font-medium capitalize">{f.value}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="transcript">
          <SectionCard>
            <SectionHeader title="Transcript" description="Full conversation with your AI receptionist" />
            {transcript.length > 0 && (
              <ScrollArea className="h-[420px] pr-4">
                <TranscriptView transcript={transcript} />
              </ScrollArea>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="recording">
          <SectionCard>
            <SectionHeader title="Recording" description="Call audio (placeholder)" />
            <AudioPlayer />
          </SectionCard>
        </TabsContent>

        <TabsContent value="customer">
          <SectionCard>
            <SectionHeader title="Customer" description="Customer profile snapshot" />
            <CustomerMini callersName={callerName} number={call.callerNumber} />
          </SectionCard>
        </TabsContent>

        <TabsContent value="actions">
          <SectionCard>
            <SectionHeader title="Suggested Actions" description="Things you could do after this call" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {suggestedActions.map((a) => (
                <button
                  key={a.label}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-3 text-left text-sm font-medium hover:bg-muted"
                >
                  <a.icon className="h-4 w-4 text-muted-foreground" />
                  {a.label}
                </button>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="tools">
          <SectionCard>
            <SectionHeader title="Tools Used" description="Tools the AI invoked during this call" />
            {call.toolsUsed.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tools were used on this call.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {call.toolsUsed.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-sm font-medium capitalize text-accent-foreground">
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    {t.replace(/_/g, " ")}
                  </span>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="timeline">
          <SectionCard>
            <SectionHeader title="Timeline" description="Key events during this call" />
            <CallTimeline events={call.events} />
          </SectionCard>
        </TabsContent>

        <TabsContent value="audit">
          <SectionCard>
            <SectionHeader title="Audit Trail" description="System log entries for this call" />
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditRows.map((a, i) => (
                    <tr key={i} className="hover:bg-accent/40">
                      <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{a.time}</td>
                      <td className="px-4 py-3 text-sm font-medium">{a.user}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{a.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  );
}

function AudioPlayer() {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-5">
      <div className="flex items-center gap-4">
        <button className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Play className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
            <span>00:00 / 03:18</span>
            <span className="inline-flex items-center gap-1">
              <PhoneCall className="h-3 w-3" /> Recording available
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div className="h-full w-0 rounded-full bg-primary transition-all" />
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        This is a placeholder audio player. In production, the recorded call audio would stream here.
      </p>
    </div>
  );
}

function CustomerMini({ callersName, number }: { callersName: string; number: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {initials(callersName)}
        </div>
        <div>
          <p className="text-sm font-semibold">{callersName}</p>
          <p className="text-xs text-muted-foreground">{maskPhone(number)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
          <Phone className="h-4 w-4" />
          Call
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
          <Mail className="h-4 w-4" />
          Email
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <User className="h-4 w-4" />
          View Profile
        </button>
      </div>
    </div>
  );
}
