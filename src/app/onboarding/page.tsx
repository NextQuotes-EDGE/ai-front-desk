"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Globe, Building2, MapPin, Bot, SlidersHorizontal, Rocket,
  ArrowRight, ArrowLeft, CheckCircle2, Phone, Clock,
  MessageSquare, CreditCard, Voicemail, BookOpen, Plug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const TOTAL_STEPS = 5;

const STEP_META = [
  { label: "Business", icon: Building2 },
  { label: "Location", icon: MapPin },
  { label: "AI Voice", icon: Bot },
  { label: "Features", icon: SlidersHorizontal },
  { label: "Launch", icon: Rocket },
];

const BUSINESS_TYPES = ["Hotel", "Restaurant", "Salon & Spa", "Clinic", "Real Estate", "Other"];
const TIMEZONES = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "Europe/London", "Asia/Tokyo"];
const LANGUAGES = ["English", "Spanish", "French", "German", "Japanese", "Mandarin", "Arabic"];
const VOICE_OPTIONS = ["Professional Female", "Professional Male", "Friendly Female", "Friendly Male", "Warm & Calm"];
const PERSONALITY_TRAITS = ["Professionalism", "Warmth", "Conciseness", "Enthusiasm"];

const FEATURES = [
  { key: "reservations", label: "Reservations", icon: BookOpen, description: "Handle dining & room bookings" },
  { key: "appointments", label: "Appointments", icon: Clock, description: "Schedule appointments & meetings" },
  { key: "callBooking", label: "Call Booking", icon: Phone, description: "Book via inbound calls" },
  { key: "payments", label: "Payments", icon: CreditCard, description: "Process payments & invoices" },
  { key: "sms", label: "SMS", icon: MessageSquare, description: "Send & receive text messages" },
  { key: "voicemail", label: "Voicemail", icon: Voicemail, description: "Transcribe & summarize voicemail" },
  { key: "knowledge", label: "Knowledge Import", icon: BookOpen, description: "Import FAQs & business docs" },
  { key: "integrations", label: "Integrations", icon: Plug, description: "Connect to your existing tools" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Step 1 — Business
  const [bizName, setBizName] = useState("");
  const [bizType, setBizType] = useState("");
  const [bizPhone, setBizPhone] = useState("");
  const [bizAddress, setBizAddress] = useState("");
  const [bizTimezone, setBizTimezone] = useState("America/New_York");
  const [bizLanguage, setBizLanguage] = useState("English");

  // Step 2 — Location
  const [locName, setLocName] = useState("");
  const [locAddress, setLocAddress] = useState("");
  const [locPhone, setLocPhone] = useState("");
  const [locCapacity, setLocCapacity] = useState("");
  const [locHoursNote, setLocHoursNote] = useState("Mon–Sun 8 AM – 10 PM");

  // Step 3 — AI
  const [aiName, setAiName] = useState("Ava");
  const [aiGreeting, setAiGreeting] = useState("Thank you for calling! How can I help you today?");
  const [aiVoice, setAiVoice] = useState("Professional Female");
  const [aiAccent, setAiAccent] = useState("English");
  const [aiPhone, setAiPhone] = useState("");
  const [personality, setPersonality] = useState<Record<string, number>>(
    Object.fromEntries(PERSONALITY_TRAITS.map((t) => [t, 70]))
  );

  // Step 4 — Features
  const [features, setFeatures] = useState<Record<string, boolean>>({
    reservations: true,
    appointments: true,
    callBooking: false,
    payments: false,
    sms: true,
    voicemail: true,
    knowledge: true,
    integrations: false,
  });

  function toggleFeature(key: string) {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function setPersonalityValue(trait: string, val: number) {
    setPersonality((prev) => ({ ...prev, [trait]: val }));
  }

  function next() {
    if (step < TOTAL_STEPS) setStep(step + 1);
  }
  function prev() {
    if (step > 1) setStep(step - 1);
  }

  function handleFinish() {
    toast.success("Your AI receptionist is live!");
    router.push("/dashboard");
  }

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b bg-card px-6 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Globe className="size-4 text-primary" />
          </div>
          <span className="text-sm font-semibold tracking-tight">AI Front Desk</span>
        </div>
        <button
          onClick={() => toast.info("Setup saved — you can continue anytime")}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Skip for now
        </button>
      </header>

      {/* Progress */}
      <div className="px-6 pt-6">
        <div className="mx-auto max-w-xl space-y-3">
          <div className="flex items-center justify-between">
            {STEP_META.map((s, i) => {
              const active = i + 1 === step;
              const done = i + 1 < step;
              return (
                <div key={s.label} className="flex items-center gap-1.5">
                  <div
                    className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                      done
                        ? "bg-primary text-primary-foreground"
                        : active
                          ? "bg-primary/15 text-primary ring-2 ring-primary/30"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <CheckCircle2 className="size-3.5" /> : i + 1}
                  </div>
                  <span
                    className={`hidden text-xs font-medium sm:block ${
                      active ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex flex-1 items-start justify-center overflow-y-auto p-6 pt-8">
        <div className="w-full max-w-xl space-y-6">
          {/* Step 1 — Business details */}
          {step === 1 && (
            <div className="rounded-xl border border-border bg-card p-8 shadow-card space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold tracking-tight">Business details</h2>
                <p className="text-sm text-muted-foreground">Tell us about your business.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Business name</Label>
                  <Input placeholder="Grand Meridian Hotel" value={bizName} onChange={(e) => setBizName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Business type</Label>
                  <Select value={bizType} onValueChange={(v) => v && setBizType(v)}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input type="tel" placeholder="+1 (555) 000-0000" value={bizPhone} onChange={(e) => setBizPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select value={bizTimezone} onValueChange={(v) => v && setBizTimezone(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Address</Label>
                  <Input placeholder="123 Main St, City, State" value={bizAddress} onChange={(e) => setBizAddress(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Primary language</Label>
                  <Select value={bizLanguage} onValueChange={(v) => v && setBizLanguage(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2 — Location */}
          {step === 2 && (
            <div className="rounded-xl border border-border bg-card p-8 shadow-card space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold tracking-tight">Location setup</h2>
                <p className="text-sm text-muted-foreground">Configure your primary location.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Location name</Label>
                  <Input placeholder="Downtown Branch" value={locName} onChange={(e) => setLocName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input type="tel" placeholder="+1 (555) 000-0000" value={locPhone} onChange={(e) => setLocPhone(e.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Address</Label>
                  <Input placeholder="456 Oak Ave, City, State" value={locAddress} onChange={(e) => setLocAddress(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Capacity (optional)</Label>
                  <Input type="number" placeholder="120" value={locCapacity} onChange={(e) => setLocCapacity(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Business hours</Label>
                  <Input placeholder="Mon–Sun 8 AM – 10 PM" value={locHoursNote} onChange={(e) => setLocHoursNote(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 3 — AI Receptionist */}
          {step === 3 && (
            <div className="rounded-xl border border-border bg-card p-8 shadow-card space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold tracking-tight">AI receptionist</h2>
                <p className="text-sm text-muted-foreground">Customize your AI agent&apos;s identity and voice.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>AI name</Label>
                  <Input placeholder="Ava" value={aiName} onChange={(e) => setAiName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Phone number to link</Label>
                  <Input type="tel" placeholder="+1 (555) 000-0000" value={aiPhone} onChange={(e) => setAiPhone(e.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Default greeting</Label>
                  <Input placeholder="Thank you for calling!" value={aiGreeting} onChange={(e) => setAiGreeting(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Voice</Label>
                  <Select value={aiVoice} onValueChange={(v) => v && setAiVoice(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VOICE_OPTIONS.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Language / Accent</Label>
                  <Select value={aiAccent} onValueChange={(v) => v && setAiAccent(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label className="text-sm">Personality sliders</Label>
                {PERSONALITY_TRAITS.map((trait) => (
                  <div key={trait} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{trait}</span>
                      <span className="font-mono text-xs text-muted-foreground">{personality[trait]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={personality[trait]}
                      onChange={(e) => setPersonalityValue(trait, Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4 — Features */}
          {step === 4 && (
            <div className="rounded-xl border border-border bg-card p-8 shadow-card space-y-6">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold tracking-tight">Capabilities & features</h2>
                <p className="text-sm text-muted-foreground">Enable the AI features your business needs.</p>
              </div>

              <div className="space-y-1">
                {FEATURES.map((f) => (
                  <div
                    key={f.key}
                    className="flex items-center justify-between rounded-lg border border-transparent px-3 py-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                        <f.icon className="size-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{f.label}</p>
                        <p className="text-xs text-muted-foreground">{f.description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={!!features[f.key]}
                      onCheckedChange={() => toggleFeature(f.key)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5 — Review & Launch */}
          {step === 5 && (
            <div className="rounded-xl border border-border bg-card p-8 shadow-card space-y-6">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100">
                  <CheckCircle2 className="size-7 text-emerald-600" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold tracking-tight">Your AI is ready</h2>
                  <p className="text-sm text-muted-foreground">Review your configuration below.</p>
                </div>
              </div>

              <div className="space-y-4 rounded-lg bg-muted/50 p-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-muted-foreground text-xs">Business</p>
                    <p className="font-medium">{bizName || "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Type</p>
                    <p className="font-medium">{bizType || "—"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">AI Name</p>
                    <p className="font-medium">{aiName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Voice</p>
                    <p className="font-medium">{aiVoice}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Language</p>
                    <p className="font-medium">{bizLanguage}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Location</p>
                    <p className="font-medium">{locName || "—"}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-muted-foreground text-xs mb-2">Enabled features</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FEATURES.filter((f) => features[f.key]).map((f) => (
                      <span
                        key={f.key}
                        className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                      >
                        <f.icon className="size-3" />
                        {f.label}
                      </span>
                    ))}
                    {FEATURES.every((f) => !features[f.key]) && (
                      <span className="text-xs text-muted-foreground">No features enabled</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={prev}
              disabled={step === 1}
              className="gap-1.5"
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>

            {step < TOTAL_STEPS ? (
              <Button onClick={next} className="gap-1.5">
                Next
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button onClick={handleFinish} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
                <Rocket className="size-4" />
                Launch AI
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
