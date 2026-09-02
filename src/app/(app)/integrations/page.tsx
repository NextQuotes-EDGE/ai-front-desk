"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plug,
  Settings,
  Phone,
  MessageCircle,
  CalendarCheck,
  Building2,
  UsersRound,
  CreditCard,
  ChartNoAxesColumn,
  Server,
  Sparkles,
  Check,
  LoaderCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchIntegrations } from "@/services";
import { mockIntegrations } from "@/lib/mock-data";
import type { Integration, IntegrationCategory } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { EmptyState } from "@/components/features/empty-state";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const CATEGORY_LABELS: Record<string, string> = {
  All: "All",
  telephony: "Voice",
  messaging: "Messaging",
  calendar: "Calendar",
  "hotel-pms": "Hotel PMS",
  crm: "CRM",
  payments: "Payments",
  analytics: "Analytics",
  infrastructure: "Infrastructure",
};

const CATEGORIES = [
  "All",
  "telephony",
  "messaging",
  "calendar",
  "hotel-pms",
  "crm",
  "payments",
  "analytics",
  "infrastructure",
] as const;

type AllCategory = IntegrationCategory | "analytics" | "infrastructure";
type DisplayIntegration = Omit<Integration, "category"> & { category: AllCategory };

const EXTRA_INTEGRATIONS: DisplayIntegration[] = [
  { id: "x1", name: "Slack", category: "messaging", connected: false },
  { id: "x2", name: "Google Analytics", category: "analytics", connected: true, lastSync: "15 min ago", health: "good" },
  { id: "x3", name: "Metabase", category: "analytics", connected: false },
  { id: "x4", name: "Segment", category: "analytics", connected: false },
  { id: "x5", name: "Nebula Cloud", category: "infrastructure", connected: true, lastSync: "Just now", health: "excellent" },
  { id: "x6", name: "Stripe", category: "payments", connected: false },
  { id: "x7", name: "Salesforce", category: "crm", connected: false },
  { id: "x8", name: "HotelsPro", category: "hotel-pms", connected: false },
];

type IconKey = "phone" | "messaging" | "calendar" | "pms" | "crm" | "payments" | "analytics" | "infrastructure" | "default";

const iconForCategory: Record<AllCategory, IconKey> = {
  telephony: "phone",
  messaging: "messaging",
  calendar: "calendar",
  "hotel-pms": "pms",
  restaurant: "default",
  crm: "crm",
  payments: "payments",
  analytics: "analytics",
  infrastructure: "infrastructure",
};

const iconMap: Record<IconKey, typeof Plug> = {
  phone: Phone,
  messaging: MessageCircle,
  calendar: CalendarCheck,
  pms: Building2,
  crm: UsersRound,
  payments: CreditCard,
  analytics: ChartNoAxesColumn,
  infrastructure: Server,
  default: Plug,
};

export default function IntegrationsPage() {
  const { data } = useQuery({ queryKey: ["integrations"], queryFn: fetchIntegrations });
  const integrations = useMemo<DisplayIntegration[]>(
    () => [...(data ?? mockIntegrations), ...EXTRA_INTEGRATIONS],
    [data]
  );

  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [connected, setConnected] = useState<Record<string, boolean>>({});

  const isConnected = (id: string, initial: boolean | undefined) => connected[id] ?? initial ?? false;

  const filtered = useMemo(() => {
    return integrations.filter((i) => {
      if (category !== "All" && i.category !== category) return false;
      if (search && !`${i.name}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [integrations, category, search]);

  return (
    <>
      <PageHeader
        title="Integrations"
        description="Connect the tools that power your AI Front Desk."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                category === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search integrations..."
            className="pl-8"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Plug}
          title="No integrations found"
          description="Try a different search or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((integration) => {
            const key = iconForCategory[integration.category] ?? "default";
            const Icon = iconMap[key];
            const connectedState = isConnected(integration.id, integration.connected);
            return (
              <div
                key={integration.id}
                className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-card"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{integration.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{CATEGORY_LABELS[integration.category]}</p>
                    </div>
                  </div>
                  <StatusBadge variant={connectedState ? "success" : "secondary"}>
                    {connectedState ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-3 w-3" /> Connected
                      </span>
                    ) : (
                      "Not connected"
                    )}
                  </StatusBadge>
                </div>

                <p className="flex-1 text-sm text-muted-foreground">
                  {descriptionFor(integration)}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  {connectedState && (
                    <span className="text-xs text-muted-foreground">
                      {integration.lastSync ? `Last sync ${integration.lastSync}` : "Synced"}
                    </span>
                  )}
                  <div className="ml-auto flex gap-2">
                    {connectedState ? (
                      <ConfigureSheet integration={integration} />
                    ) : (
                      <ConnectDialog integration={integration} onConnect={() => setConnected((p) => ({ ...p, [integration.id]: true }))} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function descriptionFor(i: DisplayIntegration): string {
  const map: Record<string, string> = {
    "Twilio Voice": "Programmable voice and telephony routing for your AI receptionist.",
    VodaPay: "Local payment gateway for deposits and transactions.",
    "Google Calendar": "Two-way sync for bookings and appointments.",
    "Seven Rooms": "Restaurant reservations and floor management.",
    "Hotel PMS Cloud": "Hotel property management and room availability.",
    "HubSpot CRM": "Contact and deal management for your front desk.",
    "WhatsApp Business": "Send and receive messages over WhatsApp.",
    Slack: "Team notifications and alerts for front desk activity.",
    "Google Analytics": "Web and call attribution analytics.",
    Metabase: "Self-serve analytics dashboards and reporting.",
    Segment: "Customer data pipeline and event routing.",
    "Nebula Cloud": "Managed infrastructure and hosting services.",
    Stripe: "Global payment processing and subscriptions.",
    Salesforce: "Enterprise customer relationship management.",
    HotelsPro: "Channel manager and rate distribution for hotels.",
  };
  return map[i.name] ?? `${i.name} integration for your AI Front Desk.`;
}

function ConnectDialog({ integration, onConnect }: { integration: DisplayIntegration; onConnect: () => void }) {
  const [connecting, setConnecting] = useState(false);
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Plug className="h-3.5 w-3.5" /> Connect
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect {integration.name}</DialogTitle>
          <DialogDescription>
            Connect this integration to your workspace. Credentials are not stored in demo mode.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>API key</Label>
            <Input placeholder="sk_..." className="mt-1.5" type="password" />
          </div>
          <div>
            <Label>Webhook URL</Label>
            <Input placeholder="https://api.grandmeridian.ng/webhooks" className="mt-1.5" />
          </div>
          <label className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
            <span>Enable this integration</span>
            <Switch defaultChecked />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button
            disabled={connecting}
            onClick={() => {
              setConnecting(true);
              setTimeout(() => {
                onConnect();
                setConnecting(false);
                toast.success(`${integration.name} connected`);
              }, 600);
            }}
          >
            {connecting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConfigureSheet({ integration }: { integration: DisplayIntegration }) {
  const sections = [
    {
      title: "Status",
      rows: [
        { label: "Connection", value: "Connected" },
        { label: "Last sync", value: integration.lastSync ?? "Just now" },
        { label: "Health", value: integration.health ? capitalize(integration.health) : "Good" },
      ],
    },
    {
      title: "API settings",
      rows: [
        { label: "Base URL", value: "api." + integration.name.toLowerCase().replace(/\s+/g, "") + ".com" },
        { label: "Version", value: "v2" },
        { label: "Timeout", value: "10s" },
      ],
    },
    {
      title: "Permissions",
      toggles: [
        { label: "Auto-sync data", defaultChecked: true },
        { label: "Allow AI to use this tool", defaultChecked: true },
        { label: "Read-only access", defaultChecked: false },
      ],
    },
    {
      title: "Webhooks",
      rows: [
        { label: "Inbound URL", value: "configured" },
        { label: "Events", value: "booking.created, booking.cancelled" },
      ],
    },
    {
      title: "Sync",
      toggles: [
        { label: "Scheduled sync", defaultChecked: true },
        { label: "Live webhooks", defaultChecked: true },
      ],
    },
  ];

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" size="sm" />}>
        <Settings className="h-3.5 w-3.5" /> Configure
      </SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{integration.name}</SheetTitle>
          <SheetDescription>Integration configuration</SheetDescription>
        </SheetHeader>

        {sections.map((section) => (
          <div key={section.title} className="px-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </h4>
            <div className="mb-4 space-y-1.5">
              {section.rows &&
                section.rows.map((r) => (
                  <div key={r.label} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
                    <span className="text-muted-foreground">{r.label}</span>
                    <span className="font-medium">{r.value}</span>
                  </div>
                ))}
              {section.toggles &&
                section.toggles.map((t) => (
                  <div key={t.label} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
                    <span>{t.label}</span>
                    <Switch defaultChecked={t.defaultChecked} />
                  </div>
                ))}
            </div>
            <Separator />
          </div>
        ))}

        <div className="flex gap-2 px-4 pt-2">
          <Button onClick={() => toast.success(`${integration.name} settings saved`)}>Save settings</Button>
          <Button variant="outline" onClick={() => toast.info(`Synced ${integration.name}`)}>
            Test sync
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
