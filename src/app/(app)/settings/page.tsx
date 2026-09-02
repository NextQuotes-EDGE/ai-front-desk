"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  MapPin,
  Bot,
  BellRing,
  ShieldAlert,
  SlidersHorizontal,
  Plus,
  KeyRound,
  RefreshCw,
  Monitor,
  Laptop,
  Smartphone,
  BookOpen,
  Wrench,
  Save,
  UserCog,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAIConfig, fetchLocations } from "@/services";
import { mockLocations } from "@/lib/mock-data";
import { maskPhone } from "@/lib/format";
import type { AIConfig } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const SETTINGS_TAB_MAP: Record<string, string> = { help: "advanced" };

const API_KEYS = [
  { id: "ak1", name: "Production", prefix: "sk_live_", masked: "••••••••4f2a", created: "Aug 12, 2025", lastUsed: "2 min ago" },
  { id: "ak2", name: "Staging", prefix: "sk_test_", masked: "••••••••91cc", created: "Jun 3, 2025", lastUsed: "Yesterday" },
];

const DEVICES = [
  { id: "d1", label: "Chrome · Windows 11", icon: Monitor, location: "Main Branch, Lagos", lastActive: "Current session", current: true },
  { id: "d2", label: "Safari · iPhone 15", icon: Smartphone, location: "Lekki, Lagos", lastActive: "2 hours ago", current: false },
  { id: "d3", label: "Firefox · macOS", icon: Laptop, location: "Victoria Island", lastActive: "3 days ago", current: false },
];

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsPageContent />
    </Suspense>
  );
}

function SettingsPageContent() {
  const searchParams = useSearchParams();
  const tab = SETTINGS_TAB_MAP[searchParams.get("tab") ?? ""] ?? "business";

  const { data: aiConfig } = useQuery({ queryKey: ["ai-config"], queryFn: fetchAIConfig });
  const { data: locations } = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  const locs = locations ?? mockLocations;

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure your business, AI, notifications, and security."
      />

      <SettingsSwitcher />

      <Tabs key={tab} defaultValue={tab}>
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="business"><Building2 className="h-4 w-4" /> Business</TabsTrigger>
            <TabsTrigger value="locations"><MapPin className="h-4 w-4" /> Locations</TabsTrigger>
            <TabsTrigger value="ai"><Bot className="h-4 w-4" /> AI</TabsTrigger>
            <TabsTrigger value="notifications"><BellRing className="h-4 w-4" /> Notifications</TabsTrigger>
            <TabsTrigger value="security"><ShieldAlert className="h-4 w-4" /> Security</TabsTrigger>
            <TabsTrigger value="billing"><Building2 className="h-4 w-4" /> Billing</TabsTrigger>
            <TabsTrigger value="advanced"><SlidersHorizontal className="h-4 w-4" /> Advanced</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="business">
          <BusinessTab />
        </TabsContent>
        <TabsContent value="locations">
          <LocationsTab locs={locs} />
        </TabsContent>
        <TabsContent value="ai">
          <AITab aiConfig={aiConfig} />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>
        <TabsContent value="billing">
          <BillingTab />
        </TabsContent>
        <TabsContent value="advanced">
          <AdvancedTab />
        </TabsContent>
      </Tabs>
    </>
  );
}

function SettingsSwitcher() {
  const [tone, setTone] = useState("light");
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span>Theme:</span>
      <Select value={tone} onValueChange={(v) => setTone(v ?? "light")}>
        <SelectTrigger size="sm"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="light">Light</SelectItem>
          <SelectItem value="dark">Dark</SelectItem>
          <SelectItem value="system">System</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function BusinessTab() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard className="lg:col-span-2">
        <SectionHeader title="Business profile" description="Company identity used across the product" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Business name" defaultValue="Grand Meridian" />
          <Field label="Logo" placeholder="https://..." type="url" />
          <Field label="Business phone" defaultValue="+234 803 000 1122" />
          <Field label="Email" defaultValue="hello@grandmeridian.ng" type="email" />
          <Field label="Website" defaultValue="https://grandmeridian.ng" type="url" />
          <Field label="Address" defaultValue="12 Adeola Odeku, Victoria Island, Lagos" className="sm:col-span-2" />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Regional defaults" description="Timezone and language for new resources" />
        <Field label="Default timezone" as="select">
          <Select defaultValue="wat">
            <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="wat">West Africa Time (WAT)</SelectItem>
              <SelectItem value="est">Eastern (EST)</SelectItem>
              <SelectItem value="gmt">Greenwich (GMT)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Default language" as="select">
          <Select defaultValue="en">
            <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="pt">Portuguese</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Branding color" as="custom">
          <div className="mt-1.5 flex items-center gap-2">
            <input type="color" defaultValue="#0f766e" className="h-8 w-10 rounded border border-border bg-transparent" />
            <Input defaultValue="#0f766e" className="w-28" />
          </div>
        </Field>
      </SectionCard>

      <SaveCard />
    </div>
  );
}

function LocationsTab({ locs }: { locs: typeof mockLocations }) {
  return (
    <SectionCard>
      <SectionHeader
        title="Locations"
        description="Manage your physical locations"
        action={
          <Button variant="outline" size="sm" onClick={() => toast.success("Add location dialog opened")}>
            <Plus className="h-3.5 w-3.5" /> Add Location
          </Button>
        }
      />
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Timezone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {locs.map((l) => (
              <tr key={l.id} className="hover:bg-accent/40">
                <td className="px-4 py-3 font-medium">{l.name}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground tabular-nums">{maskPhone(l.phone)}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{l.timezone}</td>
                <td className="px-4 py-3">
                  <StatusBadge variant="success">{l.status === "active" ? "Active" : "Inactive"}</StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <Button variant="outline" size="sm" onClick={() => toast.info(`Managing ${l.name}`)}>Manage</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

function AITab({ aiConfig }: { aiConfig?: AIConfig }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard>
        <SectionHeader title="AI identity" description="How your AI receptionist presents" />
        <Field label="AI name" defaultValue={aiConfig?.assistantName ?? "Amara"} />
        <Field label="Voice" as="select">
          <Select defaultValue={(aiConfig?.voice ?? "aria").toLowerCase()}>
            <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="aria">Aria</SelectItem>
              <SelectItem value="nova">Nova</SelectItem>
              <SelectItem value="jada">Jada</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Greeting" defaultValue={aiConfig?.greeting} className="sm:col-span-full" />
        <div className="sm:col-span-full">
          <Label>Personality</Label>
          <Input className="mt-1.5" defaultValue={aiConfig?.personality} />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Personality" description="Tone and behaviour sliders" />
        <Slider label="Formality" value={60} hint="Warm to formal" />
        <Slider label="Enthusiasm" value={75} hint="Measured to enthusiastic" />
        <Slider label="Conciseness" value={50} hint="Detailed to direct" />
        <Slider label="Empathy" value={80} hint="Matter-of-fact to caring" />
        <div className="mt-4 flex items-center justify-between">
          <Button onClick={() => toast.success("AI settings saved")}><Save className="h-4 w-4" /> Save AI settings</Button>
          <Link href="/knowledge" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <BookOpen className="h-4 w-4" /> Knowledge
          </Link>
        </div>
      </SectionCard>
    </div>
  );
}

function NotificationsTab() {
  return (
    <SectionCard className="max-w-2xl">
      <SectionHeader title="Notification preferences" description="Choose how you want to be alerted" />
      <ToggleRow label="Call notifications" sub="Notify on new or missed calls" defaultChecked />
      <ToggleRow label="SMS notifications" sub="Notify via SMS" defaultChecked />
      <ToggleRow label="Email notifications" sub="Daily email digest" defaultChecked />
      <ToggleRow label="Daily summaries" sub="Receive a daily AI performance summary" />
      <div className="mt-4"><SaveCard minimal /></div>
    </SectionCard>
  );
}

function SecurityTab() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard>
        <SectionHeader title="Password & 2FA" description="Authentication settings" />
        <Field label="Current password" type="password" placeholder="••••••••" />
        <Field label="New password" type="password" placeholder="••••••••" />
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5">
          <div>
            <p className="text-sm font-medium">Two-factor authentication</p>
            <p className="text-xs text-muted-foreground">Protect your account with 2FA</p>
          </div>
          <Switch defaultChecked />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Active sessions" description="Devices currently signed in" />
        <div className="space-y-2">
          {DEVICES.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <d.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {d.label}
                    {d.current && <StatusBadge variant="success" className="ml-2">Current</StatusBadge>}
                  </p>
                  <p className="text-xs text-muted-foreground">{d.location} · {d.lastActive}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => toast.info("Session revoked")}>Revoke</Button>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard className="lg:col-span-2">
        <SectionHeader
          title="API keys"
          description="Keys used to access the API"
          action={
            <Button variant="outline" size="sm" onClick={() => toast.success("API key created")}>
              <Plus className="h-3.5 w-3.5" /> Create key
            </Button>
          }
        />
        <div className="space-y-2">
          {API_KEYS.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{k.name} <span className="text-xs text-muted-foreground tabular-nums">{k.prefix}{k.masked}</span></p>
                  <p className="text-xs text-muted-foreground">Created {k.created} · Last used {k.lastUsed}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => toast.error("API key revoked")}>Revoke</Button>
            </div>
          ))}
        </div>
        <div className="mt-4"><SaveCard minimal /></div>
      </SectionCard>
    </div>
  );
}

function BillingTab() {
  return (
    <SectionCard className="max-w-2xl">
      <SectionHeader title="Billing" description="Manage your subscription and invoices" />
      <div className="flex items-center justify-between rounded-lg border border-border p-3">
        <div>
          <p className="text-sm font-medium">Professional plan</p>
          <p className="text-xs text-muted-foreground">₦120K/month · Renews Oct 1, 2025</p>
        </div>
        <StatusBadge variant="success">Active</StatusBadge>
      </div>
      <div className="mt-4 flex gap-2">
        <Button onClick={() => toast.info("Managing subscription")}>Manage subscription</Button>
        <Button variant="outline" onClick={() => toast.success("Downloading invoice")}>Download invoice</Button>
      </div>
    </SectionCard>
  );
}

function AdvancedTab() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard>
        <SectionHeader title="Developer options" description="Advanced integration and engineering settings" />
        <ToggleRow label="Enable developer API" sub="Expose extended API endpoints" defaultChecked />
        <ToggleRow label="Verbose logging" sub="Log detailed request/response data" />
        <div className="mt-2">
          <Label>Custom API base URL</Label>
          <Input defaultValue="https://api.grandmeridian.ng" className="mt-1.5" />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Integrations & caching" description="System-level controls" />
        <ToggleRow label="Enable response caching" sub="Cache AI responses to reduce latency" defaultChecked />
        <ToggleRow label="Automatic webhook retries" sub="Retry failed webhook deliveries" defaultChecked />
        <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
          <div className="flex items-center gap-2 text-sm">
            <Wrench className="h-4 w-4 text-muted-foreground" />
            <span>Force data resync</span>
          </div>
          <Button variant="outline" onClick={() => toast.success("Resync started")}>
            <RefreshCw className="h-4 w-4" /> Force resync
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

function SaveCard({ minimal }: { minimal?: boolean }) {
  if (minimal) {
    return <Button onClick={() => toast.success("Settings saved")}><Save className="h-4 w-4" /> Save changes</Button>;
  }
  return (
    <SectionCard className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <UserCog className="h-4 w-4" /> Your changes are saved to this workspace.
      </div>
      <Button onClick={() => toast.success("Settings saved")}><Save className="h-4 w-4" /> Save changes</Button>
    </SectionCard>
  );
}

function ToggleRow({ label, sub, defaultChecked }: { label: string; sub?: string; defaultChecked?: boolean }) {
  return (
    <>
      <div className="flex items-center justify-between py-2.5">
        <div>
          <p className="text-sm font-medium">{label}</p>
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
        <Switch defaultChecked={defaultChecked} />
      </div>
      <Separator />
    </>
  );
}

function Field({
  label,
  defaultValue,
  placeholder,
  type,
  as,
  className,
  children,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  as?: "select" | "custom";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {as === "select" || as === "custom" ? (
        <div className="mt-1.5">{children}</div>
      ) : (
        <Input className="mt-1.5" defaultValue={defaultValue} placeholder={placeholder} type={type} />
      )}
    </div>
  );
}

function Slider({ label, value, hint }: { label: string; value: number; hint?: string }) {
  const [val, setVal] = useState(value);
  return (
    <div className="py-2">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-xs tabular-nums text-muted-foreground">{val}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={val}
        onChange={(e) => setVal(Number(e.target.value))}
        className="w-full accent-primary"
      />
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
