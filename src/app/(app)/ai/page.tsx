"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  PhoneCall,
  CalendarCheck,
  HeartHandshake,
  AlertTriangle,
  Timer,
  Mic,
  Sparkles,
  Save,
  ExternalLink,
  Phone,
  BookOpen,
  Languages,
  Volume2,
  RotateCcw,
  Voicemail,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAIConfig, fetchAIBehavior } from "@/services";
import { mockIntegrations } from "@/lib/mock-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { MetricCard } from "@/components/features/metric-card";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const AI_TAB_MAP: Record<string, string> = { voice: "voice", tools: "integrations" };

const overviewMetrics = [
  { label: "Today's Calls", value: "128", icon: PhoneCall },
  { label: "Today's Bookings", value: "24", icon: CalendarCheck },
  { label: "Care Calls", value: "9", icon: HeartHandshake },
  { label: "Escalations", value: "1", icon: AlertTriangle },
  { label: "Avg Handling", value: "1m 42s", icon: Timer },
  { label: "Live Voicemails", value: "7", icon: Mic },
];

const providerStatus = [
  { name: "OpenAI", service: "Conversation brain", health: "operational" as const, latency: "240ms" },
  { name: "Twilio Voice", service: "Telephony", health: "operational" as const, latency: "120ms" },
  { name: "ElevenLabs", service: "Voice synthesis", health: "operational" as const, latency: "180ms" },
];

const availabilityCards = [
  { title: "Always available", note: "AI answers every call, 24/7 across all locations." },
  { title: "After hours assist", note: "Handles calls outside business hours with voicemail + callback." },
  { title: "Multiple-location routing", note: "Routes callers to the right branch by intent and area code." },
];

const personalityTraits = [
  { label: "Tone", value: "Warm" },
  { label: "Friendliness", value: 92 },
  { label: "Enthusiasm", value: 88 },
  { label: "Politeness", value: 96 },
  { label: "Efficiency", value: 84 },
  { label: "Proactivity", value: 78 },
];

const behaviorRules = [
  { description: "Read back booking details before confirming", enabled: true },
  { description: "Confirm cancellation before processing", enabled: true },
  { description: "Confirm payment or deposit amounts", enabled: true },
  { description: "Upsell related services on qualifying calls", enabled: true },
];

const behaviorKeywords = ["reservation", "cancellation", "pricing", "availability", "complaint", "callback"];

const phoneRoutingRules = [
  { condition: "Intent is Reservation", action: "Confirm availability & book" },
  { condition: "Intent is Complaint", action: "Transfer to on-duty manager" },
  { condition: "Intent is Pricing", action: "Answer from knowledge base" },
  { condition: "No clear intent", action: "Ask clarifying question" },
  { condition: "Caller is VIP", action: "Priority routing to manager" },
];

const notificationsList = [
  { label: "Missed calls", note: "Alert when a call is missed", enabled: true },
  { label: "Urgent alerts", note: "Immediate alerts for critical events", enabled: true },
  { label: "Daily summary", note: "End-of-day performance digest", enabled: true },
  { label: "Escalations", note: "When a call is escalated to human", enabled: true },
  { label: "Unknown caller", note: "When the caller cannot be identified", enabled: false },
];

function TabActions({ label, onSave }: { label: string; onSave: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground sm:inline">{label}</span>
      <Button onClick={onSave} size="sm">
        <Save className="h-3.5 w-3.5" /> Save changes
      </Button>
    </div>
  );
}

export default function AIControlCenterPage() {
  return (
    <Suspense fallback={null}>
      <AIControlCenterContent />
    </Suspense>
  );
}

function AIControlCenterContent() {
  const searchParams = useSearchParams();
  const tab = AI_TAB_MAP[searchParams.get("tab") ?? ""] ?? "overview";

  const { data: config, isLoading: loadingConfig } = useQuery({
    queryKey: ["ai-config"],
    queryFn: fetchAIConfig,
  });
  const { data: behavior } = useQuery({
    queryKey: ["ai-behavior"],
    queryFn: fetchAIBehavior,
  });

  const save = () => toast.success("AI settings saved");

  const topKnowledge = [
    "FAQs - General",
    "Dinner Menu",
    "Room Rates 2025",
    "Cancellation Policy",
    "Spa Services Guide",
  ];

  const connectedIntegrations = mockIntegrations.filter((i) => i.connected);

  return (
    <>
      <PageHeader
        title="AI Receptionist"
        description="Configure your AI front desk assistant, voice, behavior, and routing."
        actions={
          <Link
            href="/test-call"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Phone className="h-4 w-4" /> Test AI Call
          </Link>
        }
      />

      <Tabs key={tab} defaultValue={tab}>
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="receptionist">Receptionist</TabsTrigger>
            <TabsTrigger value="personality">Personality</TabsTrigger>
            <TabsTrigger value="behavior">Behavior</TabsTrigger>
            <TabsTrigger value="voice">Voice</TabsTrigger>
            <TabsTrigger value="knowledge">Knowledge</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="routing">Phone Routing</TabsTrigger>
            <TabsTrigger value="voicemail">Voicemail</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          <StatusCard loading={loadingConfig} voice={config?.voice ?? "Aria"} />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            {overviewMetrics.map((m) => (
              <MetricCard key={m.label} label={m.label} value={m.value} icon={m.icon} />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard>
              <SectionHeader title="AI Confidence" description="How confident the AI is in its decisions" />
              <ConfidenceRow label="Intent detection" value="94%" />
              <ConfidenceRow label="Entity extraction" value="91%" />
              <ConfidenceRow label="Tool selection" value="88%" />
              <div className="mt-4 flex items-center gap-2">
                <StatusBadge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> DTMF detection enabled
                </StatusBadge>
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader title="Provider Status" description="Health of AI and telephony providers" />
              <div className="space-y-3">
                {providerStatus.map((p) => (
                  <div key={p.name} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.service} · {p.latency}</p>
                    </div>
                    <StatusBadge variant={p.health === "operational" ? "success" : "warning"} className="capitalize">
                      {p.health}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="receptionist">
          <SectionCard>
            <SectionHeader
              title="Receptionist Profile"
              description="Identity and persona of your AI front desk assistant"
              action={<TabActions label={config?.assistantName ?? "Receptionist"} onSave={save} />}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Name</Label>
                <Input defaultValue={config?.assistantName ?? "Amara"} className="mt-1.5" />
              </div>
              <div>
                <Label>Country</Label>
                <Select defaultValue="Nigeria">
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Nigeria", "United Kingdom", "United States", "Ghana", "Kenya"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Accent</Label>
                <Select defaultValue="Nigerian">
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["British", "Yoruba", "Nigerian", "American", "South African"].map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Language</Label>
                <Select defaultValue={config?.language ?? "English (Nigeria)"}>
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["English (Nigeria)", "English (UK)", "Yoruba", "Hausa", "Pidgin"].map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>Greeting</Label>
                <Input defaultValue={config?.greeting} className="mt-1.5" />
              </div>
              <div className="sm:col-span-2">
                <Label>Farewell</Label>
                <Input defaultValue={config?.closingMessage} className="mt-1.5" />
              </div>
              <div className="sm:col-span-2">
                <Label>Personality</Label>
                <Textarea defaultValue={config?.personality} className="mt-1.5" />
              </div>
            </div>
          </SectionCard>

          <SectionCard>
            <SectionHeader title="Availability" description="When and where the AI receptionist answers" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {availabilityCards.map((a) => (
                <div key={a.title} className="rounded-lg border border-border bg-muted/30 p-4">
                  <h4 className="text-sm font-semibold">{a.title}</h4>
                  <p className="mt-1 text-xs text-muted-foreground">{a.note}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="personality">
          <SectionCard>
            <SectionHeader
              title="Personality Traits"
              description="Adjust how your AI sounds and behaves"
              action={<TabActions label={behavior?.responseStyle ?? ""} onSave={save} />}
            />
            <div className="space-y-5">
              {personalityTraits.map((t) => (
                <div key={t.label}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm font-medium">{t.label}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {typeof t.value === "number" ? `${t.value}%` : t.value}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${typeof t.value === "number" ? t.value : 90}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-sm font-medium">Personality summary</p>
              <p className="mt-1 text-sm text-muted-foreground">{config?.personality}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" onClick={() => toast.success("Personality reset to default")}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset to default
              </Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="behavior">
          <SectionCard>
            <SectionHeader
              title="Behavior Rules"
              description="Conversation rules and guardrails for the AI"
              action={<TabActions label="Rules" onSave={save} />}
            />
            <div className="space-y-2">
              {behaviorRules.map((r, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                  <span className="text-sm">{r.description}</span>
                  <Switch defaultChecked={r.enabled} />
                </div>
              ))}
            </div>
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Trigger keywords</p>
              <div className="flex flex-wrap gap-2">
                {behaviorKeywords.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-sm font-medium capitalize text-accent-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> {k}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5 rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-sm font-medium">Referral copy</p>
              <p className="mt-1 text-sm text-muted-foreground">{behavior?.uncertaintyHandling}</p>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="voice">
          <SectionCard>
            <SectionHeader
              title="Voice Settings"
              description="Select a voice and tune its delivery"
              action={<TabActions label={config?.voice ?? "Voice"} onSave={save} />}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Voice</Label>
                <Select defaultValue={config?.voice ?? "Aria"}>
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Aria", "Roger", "Sarah", "Will", "Calliope", "Echo"].map((v) => (
                      <SelectItem key={v} value={v}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Language</Label>
                <Select defaultValue={config?.language ?? "English (Nigeria)"}>
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["English (Nigeria)", "English (UK)", "English (US)"].map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Accent</Label>
                <Select defaultValue={config?.accent ?? "Nigerian"}>
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["British", "Yoruba", "Nigerian", "American"].map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Gender</Label>
                <Select defaultValue="Female">
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Female", "Male", "Neutral"].map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pitch · {config?.pitch ?? 1}</Label>
                <input type="range" min={0.5} max={1.5} step={0.1} defaultValue={config?.pitch ?? 1} className="mt-3 w-full accent-primary" />
              </div>
              <div>
                <Label>Speed · {config?.speakingSpeed ?? 1}</Label>
                <input type="range" min={0.5} max={1.5} step={0.1} defaultValue={config?.speakingSpeed ?? 1} className="mt-3 w-full accent-primary" />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <StatusBadge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Selected voice
              </StatusBadge>
              <Button variant="outline" size="sm" onClick={() => toast.info("Preview played (demo)")}>
                <Volume2 className="h-3.5 w-3.5" /> Listen
              </Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="knowledge">
          <SectionCard>
            <SectionHeader
              title="Knowledge Base"
              description="Documents the AI uses to answer callers"
              action={<TabActions label="Docs" onSave={save} />}
            />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-bold">{topKnowledge.length} documents</p>
                <p className="text-xs text-muted-foreground">Available to your AI receptionist</p>
              </div>
              <Link href="/knowledge" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                <BookOpen className="h-4 w-4" /> Manage knowledge
              </Link>
            </div>
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Top topics</p>
              <div className="space-y-2">
                {topKnowledge.map((k) => (
                  <div key={k} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                    <span className="flex items-center gap-2 text-sm">
                      <Sparkles className="h-3.5 w-3.5 text-primary" /> {k}
                    </span>
                    <Link href="/knowledge" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                      View <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="integrations">
          <SectionCard>
            <SectionHeader
              title="Connected Integrations"
              description="Systems your AI can reach into"
              action={
                <Link href="/integrations" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
                  Manage <ExternalLink className="h-4 w-4" />
                </Link>
              }
            />
            <div className="space-y-2">
              {connectedIntegrations.map((i) => (
                <div key={i.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                  <div>
                    <p className="text-sm font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{i.category} · synced {i.lastSync}</p>
                  </div>
                  <StatusBadge variant={i.health === "excellent" ? "success" : "warning"} className="capitalize">
                    {i.health}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="routing">
          <SectionCard>
            <SectionHeader
              title="Phone Routing"
              description="How calls are routed based on intent and caller"
              action={<TabActions label="Rules" onSave={save} />}
            />
            <div className="space-y-2">
              {phoneRoutingRules.map((r, i) => (
                <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{r.condition}</p>
                    <p className="text-xs text-muted-foreground">{r.action}</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="voicemail">
          <SectionCard>
            <SectionHeader
              title="Voicemail"
              description="What happens when the AI can&apos;t complete a call"
              action={<TabActions label="Voicemail" onSave={save} />}
            />
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                <div>
                  <p className="text-sm font-medium">Voicemail enabled</p>
                  <p className="text-xs text-muted-foreground">Let callers leave a message when the AI can&apos;t help</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div>
                <Label>When it plays</Label>
                <Select defaultValue="always">
                  <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Always", "After hours", "When line is busy", "When AI can't help"].map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Custom message</Label>
                <Textarea
                  defaultValue="Thanks for calling. Please leave a message and we'll get back to you shortly."
                  className="mt-1.5"
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                <div>
                  <p className="text-sm font-medium">DTMF handling</p>
                  <p className="text-xs text-muted-foreground">Allow pressing keys to self-serve</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                <div>
                  <p className="text-sm font-medium">Notification</p>
                  <p className="text-xs text-muted-foreground">Email and SMS when a voicemail is left</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Button variant="outline" onClick={() => toast.info("Test voicemail sent (demo)")}>
                <Voicemail className="h-3.5 w-3.5" /> Send test voicemail
              </Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="notifications">
          <SectionCard>
            <SectionHeader
              title="Notifications"
              description="Events you want to be alerted about"
              action={<TabActions label={`${notificationsList.filter((n) => n.enabled).length} on`} onSave={save} />}
            />
            <div className="space-y-2">
              {notificationsList.map((n) => (
                <div key={n.label} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                  <div>
                    <p className="text-sm font-medium">{n.label}</p>
                    <p className="text-xs text-muted-foreground">{n.note}</p>
                  </div>
                  <Switch defaultChecked={n.enabled} />
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  );
}

function StatusCard({ loading, voice }: { loading: boolean; voice: string }) {
  return (
    <SectionCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </span>
          <div>
            <h3 className="text-sm font-semibold">Receptionist Operational</h3>
            <p className={cn("text-xs text-muted-foreground", loading && "animate-pulse")}>
              {loading ? "Loading..." : `Voice: ${voice}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge variant="success">
            <Activity className="h-3 w-3" /> Operational
          </StatusBadge>
          <StatusBadge variant="violet">
            <Languages className="h-3 w-3" /> Multilingual
          </StatusBadge>
        </div>
      </div>
    </SectionCard>
  );
}

function ConfidenceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-medium tabular-nums">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: value }} />
      </div>
    </div>
  );
}
