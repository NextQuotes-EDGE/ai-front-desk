"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Phone,
  MapPin,
  User,
  Check,
  ShieldHalf,
  Mic,
  ArrowUpRight,
  StickyNote,
  CalendarClock,
  PhoneCall,
  PhoneMissed,
} from "lucide-react";
import { mockCalls } from "@/lib/mock-data";
import { initials, maskPhone, formatSeconds } from "@/lib/format";
import type { TranscriptSegment, Call } from "@/types";
import { CallStatus } from "@/components/features/call-status";
import { StatusBadge } from "@/components/features/status-badge";
import { PageHeader } from "@/components/features/page-header";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { ScrollArea } from "@/components/ui/scroll-area";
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
      { id: "f5", speaker: "ai", text: "Your appointment is confirmed for tomorrow at 3 PM. You'll receive a confirmation shortly.", timestamp: "10:00:32", toolCall: "create_appointment", confidence: 0.95 },
    ],
    cancellation: [
      { id: "f1", speaker: "ai", text: "Thank you for calling Grand Meridian. How can I help you today?", timestamp: "12:10:01", confidence: 0.99 },
      { id: "f2", speaker: "caller", text: "I need to cancel my table reservation for tonight.", timestamp: "12:10:07", intent: "cancellation", confidence: 0.96 },
      { id: "f3", speaker: "ai", text: "I'm sorry to hear that. I've cancelled your reservation for tonight. You won't be charged any fee.", timestamp: "12:10:16", toolCall: "cancel_reservation", confidence: 0.94 },
    ],
    pricing: [
      { id: "f1", speaker: "ai", text: "Hi, thank you for calling. How can I help today?", timestamp: "13:00:00", confidence: 0.99 },
      { id: "f2", speaker: "caller", text: "How much is a deluxe room for the weekend?", timestamp: "13:00:06", intent: "pricing", confidence: 0.95 },
      { id: "f3", speaker: "ai", text: "A deluxe room is ₦65,000 per night. Would you like me to check availability for you?", timestamp: "13:00:14", toolCall: "check_availability", confidence: 0.93 },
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

const controlButtons = [
  { label: "Take Over", icon: User },
  { label: "Transfer", icon: PhoneCall },
  { label: "Mute", icon: Mic },
  { label: "Add Note", icon: StickyNote },
  { label: "Create Callback", icon: CalendarClock },
];

export default function LiveCallDetailPage() {
  const params = useParams<{ callId: string }>();
  const callId = params?.callId ?? "";
  const call = mockCalls.find((c) => c.id === callId);

  if (!call) {
    return (
      <PageHeader
        title="Call not found"
        description={`No live call exists with the id "${callId}". It may have ended or never existed.`}
      />
    );
  }

  const transcript = call.transcript.length > 0 ? call.transcript : buildFallbackTranscript(call);
  const callerName = call.callerName ?? call.callerNumber;

  return (
    <>
      <PageHeader
        title={callerName}
        description={`Live call · ${call.locationName} · ${call.agent}`}
        actions={
          <div className="flex items-center gap-2">
            <CallStatus status={call.status} />
            <Link href="/live" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
              ← Back to Live
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Left: profile */}
        <SectionCard>
          <SectionHeader title="Caller Profile" description="Customer and call context" />

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {initials(callerName)}
            </div>
            <div>
              <p className="text-sm font-semibold">{callerName}</p>
              <p className="text-xs text-muted-foreground">{maskPhone(call.callerNumber)}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="text-xs text-muted-foreground">Current Intent</span>
              <div className="mt-1">
                <StatusBadge variant="default" className="capitalize">{call.intent}</StatusBadge>
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Location</span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                {call.locationName}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Duration</span>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                {formatSeconds(call.durationSeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Language</span>
              <p className="mt-1 text-sm font-medium">{call.language}</p>
            </div>
          </div>

          {/* AI confidence */}
          <div className="mt-6">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">AI Confidence</span>
              <span className="text-xs font-medium tabular-nums">{Math.round(call.confidence * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", call.confidence >= 0.8 ? "bg-emerald-500" : call.confidence >= 0.6 ? "bg-amber-500" : "bg-rose-500")}
                style={{ width: `${call.confidence * 100}%` }}
              />
            </div>
          </div>

          {/* Entities */}
          <div className="mt-6">
            <span className="text-xs text-muted-foreground">Detected Entities</span>
            {call.entities.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted-foreground">No entities detected.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {call.entities.map((e, i) => (
                  <span key={i} className="rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">
                    {e.key}: <span className="text-muted-foreground">{e.value}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tools being used */}
          <div className="mt-6">
            <span className="text-xs text-muted-foreground">Tools Being Used</span>
            {call.toolsUsed.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted-foreground">No tools invoked yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {call.toolsUsed.map((t) => (
                  <li key={t} className="flex items-center gap-2 text-sm">
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="capitalize">{t.replace(/_/g, " ")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Booking status */}
          {call.outcome === "booked" || call.outcome === "scheduled" ? (
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <div className="flex items-center gap-2">
                <PhoneMissed className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">
                  Booking {call.outcome === "booked" ? "created" : "scheduled"}
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-700/80">
                {call.summary}
              </p>
            </div>
          ) : call.outcome === "escalated" ? (
            <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-3">
              <div className="flex items-center gap-2">
                <ShieldHalf className="h-4 w-4 text-rose-600" />
                <span className="text-sm font-medium text-rose-700">Human escalation</span>
              </div>
              <p className="mt-1 text-xs text-rose-700/80">This call was escalated to a human agent.</p>
            </div>
          ) : null}
        </SectionCard>

        {/* Right: transcript + timeline */}
        <div className="flex flex-col gap-4">
          <SectionCard>
            <SectionHeader title="Live Transcript" description="Real-time conversation with the AI receptionist" />
            <ScrollArea className="h-[360px] pr-4">
              <TranscriptView transcript={transcript} />
            </ScrollArea>
          </SectionCard>

          <SectionCard>
            <SectionHeader title="Call Events" description="Key events during this call" />
            <CallTimeline events={call.events} />
          </SectionCard>
        </div>
      </div>

      {/* Call controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <span className="text-sm font-semibold">Live</span>
          <span className="text-xs tabular-nums text-muted-foreground">{formatSeconds(call.durationSeconds)}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {controlButtons.map((btn) => (
            <button
              key={btn.label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              <btn.icon className="h-4 w-4" />
              {btn.label}
            </button>
          ))}
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/20">
            <PhoneMissed className="h-4 w-4" />
            End Call
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <ArrowUpRight className="h-4 w-4" />
            Take Over
          </button>
        </div>
      </div>
    </>
  );
}
