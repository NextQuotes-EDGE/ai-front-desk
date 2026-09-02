"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  Hash,
  Play,
  StopCircle,
  Bot,
  User,
  Info,
  FileText,
  Bug,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/features/page-header";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { StatusBadge } from "@/components/features/status-badge";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const scenarios = [
  {
    id: "reservation",
    label: "Reservation",
    description: "Caller wants to book a table for dinner tonight.",
    expected: "AI greets, checks availability, and confirms a reservation with details read back.",
  },
  {
    id: "appointment",
    label: "Appointment",
    description: "Caller asks to book a spa appointment.",
    expected: "AI suggests available slots and schedules an appointment.",
  },
  {
    id: "pricing",
    label: "Pricing",
    description: "Caller asks about room or menu prices.",
    expected: "AI answers with current rates or menu pricing.",
  },
  {
    id: "general",
    label: "General Question",
    description: "Caller asks a simple question (hours, location).",
    expected: "AI answers from the knowledge base.",
  },
  {
    id: "escalation",
    label: "Handle Escalation",
    description: "Caller is upset; AI should de-escalate or transfer.",
    expected: "AI detects sentiment and offers a human transfer.",
  },
  {
    id: "unknown",
    label: "Unknown Caller",
    description: "Caller is not recognized by the knowledge base.",
    expected: "AI asks clarifying questions and routes appropriately.",
  },
  {
    id: "voicemail",
    label: "Voicemail Left",
    description: "Caller expects to leave a voicemail.",
    expected: "AI takes a message and schedules a callback.",
  },
  {
    id: "callback",
    label: "Callback Request",
    description: "Caller cannot stay on the line and requests a callback.",
    expected: "AI schedules a callback without booking engine friction.",
  },
];

const scenarioScripts: Record<string, { speaker: "ai" | "caller"; text: string }[]> = {
  reservation: [
    { speaker: "ai", text: "Good afternoon, thank you for calling Grand Meridian. This is Amara. How may I assist you?" },
    { speaker: "caller", text: "Hi, I'd like to reserve a table for four tonight at 7:30." },
    { speaker: "ai", text: "Let me check availability… I can confirm a table for four at 7:30 PM in the Main Dining Room." },
    { speaker: "caller", text: "That works. Name's Adaeze." },
    { speaker: "ai", text: "Perfect. Reservation confirmed for Adaeze, four guests, 7:30 PM. You'll get an SMS confirmation." },
  ],
  appointment: [
    { speaker: "ai", text: "Welcome to Grand Meridian. How can I help?" },
    { speaker: "caller", text: "I'd like to book a full body massage for tomorrow." },
    { speaker: "ai", text: "I can book a 60-minute massage. We have 3 PM and 4 PM available tomorrow." },
    { speaker: "caller", text: "3 PM please." },
    { speaker: "ai", text: "Done — full body massage, tomorrow at 3 PM. Confirmed." },
  ],
  pricing: [
    { speaker: "ai", text: "Thanks for calling. What would you like to know?" },
    { speaker: "caller", text: "How much is a deluxe room per night?" },
    { speaker: "ai", text: "A deluxe room is ₦65,000 per night, including breakfast." },
    { speaker: "caller", text: "Great, thanks." },
    { speaker: "ai", text: "You're welcome. Anything else I can help with?" },
  ],
  escalation: [
    { speaker: "ai", text: "I'm sorry to hear you're upset — let me get this sorted for you." },
    { speaker: "caller", text: "My suite wasn't ready and I'm not happy about it." },
    { speaker: "ai", text: "I understand. I'll connect you to our on-duty manager right away." },
    { speaker: "caller", text: "Alright." },
    { speaker: "ai", text: "Connecting you now. Thanks for your patience." },
  ],
  general: [
    { speaker: "ai", text: "Welcome to Grand Meridian. How may I help?" },
    { speaker: "caller", text: "What time do you open tomorrow?" },
    { speaker: "ai", text: "We open at 8:00 AM tomorrow. Would you like to make a booking?" },
    { speaker: "caller", text: "No, that's all. Thanks." },
    { speaker: "ai", text: "Have a wonderful day!" },
  ],
  unknown: [
    { speaker: "ai", text: "Hello, this is Amara. How may I help?" },
    { speaker: "caller", text: "Uh, I got this number from a friend. Are you the restaurant?" },
    { speaker: "ai", text: "Yes — Grand Meridian, a hotel and restaurant. Were you looking to book, or something else?" },
    { speaker: "caller", text: "Just checking. Thanks." },
    { speaker: "ai", text: "No problem, feel free to call back anytime." },
  ],
  voicemail: [
    { speaker: "ai", text: "You've reached Grand Meridian. You can leave a message or ask me directly." },
    { speaker: "caller", text: "Can I just leave a voicemail?" },
    { speaker: "ai", text: "Of course. Go ahead — I'll take your message and follow up with a callback." },
    { speaker: "caller", text: "Tell the manager I'll be late for lunch." },
    { speaker: "ai", text: "Message noted. I'll pass it on and schedule a callback." },
  ],
  callback: [
    { speaker: "ai", text: "Thanks for calling. How may I assist?" },
    { speaker: "caller", text: "I'm in a hurry. Can you call me back later?" },
    { speaker: "ai", text: "Absolutely. What time works best for you?" },
    { speaker: "caller", text: "Around 2 PM." },
    { speaker: "ai", text: "You're all set — I'll call you back at 2 PM today." },
  ],
};

const dtmfPresets = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

export default function TestCallPage() {
  const [scenario, setScenario] = useState("reservation");
  const [onCall, setOnCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<{ speaker: "ai" | "caller"; text: string }[]>([
    { speaker: "ai", text: "Ready to test. Pick a scenario and start the call." },
  ]);
  const [turn, setTurn] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = scenarios.find((s) => s.id === scenario) ?? scenarios[0];
  const script = scenarioScripts[scenario] ?? [];

  const stopTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setAiSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startCall = () => {
    setOnCall(true);
    setTurn(0);
    setTranscript([{ speaker: "ai", text: "Connecting to Amara, your AI receptionist…" }]);
  };

  const endCall = () => {
    stopTimers();
    setOnCall(false);
    setTranscript((prev) => [...prev, { speaker: "ai", text: "Call ended." }]);
  };

  const simulateTurn = () => {
    if (!onCall) return;
    if (turn >= script.length) {
      setTranscript((prev) => [...prev, { speaker: "ai", text: "Conversation finished. Try another scenario." }]);
      return;
    }
    const next = script[turn];
    setTranscript((prev) => [...prev, next]);
    setTurn(turn + 1);
    if (next.speaker === "ai") {
      setAiSpeaking(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setAiSpeaking(false), 900);
    }
  };

  const sendDtmf = (digit: string) => {
    if (!onCall) return;
    setTranscript((prev) => [...prev, { speaker: "caller", text: `[DTMF ${digit}]` }]);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => simulateTurn(), 900);
  };

  const simulateResponse = () => {
    simulateTurn();
  };

  return (
    <>
      <PageHeader
        title="Test Call Lab"
        description="Try scenarios and simulate live interactions with your AI front desk."
        actions={
          <Button>
            <Phone className="h-4 w-4" />
            Open Webphone
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left column: phone + scenario + live panel */}
        <div className="space-y-4 lg:col-span-2">
          {/* Phone handset */}
          <SectionCard>
            <SectionHeader title="Test phone" description="Dial into the AI on this line" />
            <div className="flex flex-col items-center justify-center gap-4 py-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-primary/20 bg-primary/10">
                <Phone className="h-10 w-10 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-lg font-bold tracking-tight">+234 803 000 1122</p>
                <p className="text-xs text-muted-foreground">Grand Meridian · Main line</p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant={onCall ? "destructive" : "default"} size="lg" onClick={onCall ? endCall : startCall}>
                  {onCall ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                  {onCall ? "End Call" : "Start Call"}
                </Button>
                <Button variant="outline" size="icon-lg" onClick={() => setMicOn((v) => !v)} aria-label="Toggle mic">
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-rose-500" />}
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => toastTest("Using test number +234 803 000 1122")}>
                  Use test number
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMicOn(true)}>
                  <Mic className="h-3.5 w-3.5" /> Use mic
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMicOn(false)}>
                  <Volume2 className="h-3.5 w-3.5" /> Text only
                </Button>
              </div>
            </div>
          </SectionCard>

          {/* Scenario selector */}
          <SectionCard>
            <SectionHeader title="Scenario" description="Pick what you want to test" />
            <Select value={scenario} onValueChange={(v) => setScenario(v ?? "reservation")}>
              <SelectTrigger className="w-full max-w-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {scenarios.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="mt-4 rounded-lg border border-border bg-muted/20 p-4">
              <p className="text-sm font-medium">{current.description}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Expected outcome:</span> {current.expected}
              </p>
            </div>
          </SectionCard>

          {/* Live interaction panel */}
          <SectionCard>
            <SectionHeader
              title="Live interaction"
              description="Simulated transcript between you and the AI"
              action={
                onCall && aiSpeaking ? (
                  <StatusBadge variant="success">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      AI is speaking…
                    </span>
                  </StatusBadge>
                ) : onCall ? (
                  <StatusBadge variant="default">On call · {turn} turns</StatusBadge>
                ) : (
                  <StatusBadge variant="secondary">Idle</StatusBadge>
                )
              }
            />
            <div className="max-h-96 space-y-3 overflow-y-auto rounded-xl border border-border bg-background p-4">
              {transcript.map((m, i) => (
                <div key={i} className={cn("flex", m.speaker === "ai" ? "justify-start" : "justify-end")}>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                      m.speaker === "ai"
                        ? "rounded-bl-sm bg-accent text-accent-foreground"
                        : "rounded-br-sm bg-primary text-primary-foreground"
                    )}
                  >
                    <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider opacity-70">
                      {m.speaker === "ai" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                      {m.speaker === "ai" ? "Amara (AI)" : "You (Caller)"}
                    </div>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Controls */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
              <Button size="sm" onClick={simulateResponse} disabled={!onCall}>
                <Play className="h-3.5 w-3.5" />
                Simulate response
              </Button>
              <Button size="sm" variant="outline" onClick={endCall} disabled={!onCall}>
                <StopCircle className="h-3.5 w-3.5" />
                End
              </Button>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">DTMF</span>
                <div className="flex gap-1">
                  {dtmfPresets.slice(0, 6).map((d) => (
                    <button
                      key={d}
                      onClick={() => sendDtmf(d)}
                      disabled={!onCall}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-xs font-semibold hover:bg-muted disabled:opacity-40"
                    >
                      {d === "*" ? <Hash className="h-3 w-3" /> : d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right column: expected outcome, notes, debug */}
        <div className="space-y-4">
          <SectionCard>
            <SectionHeader title="Expected outcome" />
            <p className="text-sm text-muted-foreground">{current.expected}</p>
          </SectionCard>

          <SectionCard>
            <SectionHeader title="Notes" />
            <p className="text-sm text-muted-foreground">
              Use the test number to avoid dialing the live line. Text-only mode returns simulated responses without
              audio. All interactions in the lab are mocked and don&apos;t hit the production telephony stack.
            </p>
          </SectionCard>

          <SectionCard>
            <SectionHeader title="Debug info" />
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground"><Bot className="h-3.5 w-3.5" /> Provider</dt>
                <dd className="font-medium">Twilio (mock)</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground"><FileText className="h-3.5 w-3.5" /> Prompt</dt>
                <dd className="font-medium">reservation_flow_v4</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground"><Info className="h-3.5 w-3.5" /> Response</dt>
                <dd className="font-medium capitalize">{scenario}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground"><Bug className="h-3.5 w-3.5" /> Score</dt>
                <dd className="font-medium text-emerald-600">92</dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </div>
    </>
  );
}

function toastTest(message: string) {
  toast(message);
}
