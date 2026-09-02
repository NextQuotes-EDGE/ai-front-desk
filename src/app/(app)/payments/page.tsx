"use client";

import {
  Wallet,
  TriangleAlert,
  CircleDollarSign,
  RefreshCw,
  Download,
  Check,
  ArrowUpRight,
  CreditCard,
  Gauge,
  PhoneCall,
  MessageCircle,
  UsersRound,
  ShieldCheck,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchInvoices, fetchPlan } from "@/services";
import { mockInvoices, mockPlan } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import type { Invoice, Plan } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const invoiceStatusVariant: Record<Invoice["status"], "success" | "warning" | "destructive"> = {
  paid: "success",
  pending: "warning",
  overdue: "destructive",
};

const OTHER_PLANS = [
  { id: "starter", name: "Starter", monthly: 45000, features: ["250 AI minutes", "1,000 calls included", "500 messaging credits", "Up to 2 locations"], current: false },
  { id: "growth", name: "Growth", monthly: 85000, features: ["600 AI minutes", "3,000 calls included", "1,500 messaging credits", "Up to 6 locations"], current: false },
  { id: "professional", name: "Professional", monthly: 120000, features: ["1,000 AI minutes", "5,000 calls included", "2,500 messaging credits", "Unlimited locations"], current: true },
  { id: "enterprise", name: "Enterprise", monthly: 250000, features: ["Unlimited AI minutes", "Unlimited calls", "Unlimited messaging", "Dedicated support"], current: false },
];

const PAYMENT_METHODS = [
  { id: "pm1", brand: "Visa", last4: "4242", brandIcon: CreditCard, exp: "09/28", primary: true },
  { id: "pm2", brand: "Mastercard", last4: "5555", brandIcon: CreditCard, exp: "01/27", primary: false },
];

export default function PaymentsPage() {
  const { data: invoicesData } = useQuery({ queryKey: ["invoices"], queryFn: fetchInvoices });
  const { data: planData } = useQuery({ queryKey: ["plan"], queryFn: fetchPlan });

  const invoices = invoicesData ?? mockInvoices;
  const plan: Plan = planData ?? mockPlan;

  const outstanding = invoices.filter((i) => i.status === "pending" || i.status === "overdue").reduce((s, i) => s + i.amount, 0);
  const overdue = invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.amount, 0);

  const summaries = [
    { label: "Outstanding", value: formatCurrency(outstanding), icon: Wallet, tone: "text-amber-600" },
    { label: "Overdue", value: formatCurrency(overdue), icon: TriangleAlert, tone: "text-rose-600" },
    { label: "Collected this month", value: formatCurrency(120000), icon: CircleDollarSign, tone: "text-emerald-600" },
    { label: "Refunds", value: formatCurrency(50000), icon: RefreshCw, tone: "text-violet-600" },
  ];

  return (
    <>
      <PageHeader
        title="Payments"
        description="Invoices, plans, payment methods, and usage."
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summaries.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="mb-2 flex items-center gap-2">
              <s.icon className={cn("h-4 w-4", s.tone)} />
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="invoices">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="methods">Payment methods</TabsTrigger>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="usage">Usage</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="invoices">
          <SectionCard className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Invoice #</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3 font-medium">{inv.id.toUpperCase()}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{inv.period} subscription</td>
                      <td className="px-4 py-3 text-sm font-medium tabular-nums">{formatCurrency(inv.amount)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge variant={invoiceStatusVariant[inv.status]} className="capitalize">{inv.status}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{inv.date}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {inv.period === "September 2025" ? "Pending" : "Paid"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => toast.success(`Downloaded ${inv.id.toUpperCase()}`)}>
                            <Download className="h-3.5 w-3.5" /> Download
                          </Button>
                          {inv.status !== "paid" && (
                            <Button size="sm" onClick={() => toast.success("Payment link sent")}>
                              <CreditCard className="h-3.5 w-3.5" /> Pay
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="plans">
          <CurrentPlanCard plan={plan} />
          <SectionHeader
            title="Compare plans"
            description="Choose the plan that fits your scale"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {OTHER_PLANS.map((p) => (
              <div
                key={p.id}
                className={cn(
                  "flex flex-col rounded-xl border bg-card p-5 shadow-card",
                  p.current ? "border-primary" : "border-border"
                )}
              >
                {p.current && (
                  <StatusBadge variant="default" className="mb-2 self-start">Current plan</StatusBadge>
                )}
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(p.monthly)}<span className="text-sm font-normal text-muted-foreground">/month</span></p>
                <ul className="mt-4 flex-1 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}
                    </li>
                  ))}
                </ul>
                {!p.current && (
                  <Button className="mt-4" variant={p.monthly > plan.monthlyCost ? "outline" : "default"} onClick={() => toast.success(`Upgrading to ${p.name}`)}>
                    Upgrade
                  </Button>
                )}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="methods">
          <SectionCard>
            <SectionHeader
              title="Payment methods"
              description="Cards used for billing"
              action={
                <Button variant="outline" size="sm" onClick={() => toast.success("Add payment method")}>Add card</Button>
              }
            />
            <div className="space-y-2">
              {PAYMENT_METHODS.map((pm) => (
                <div key={pm.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <pm.brandIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {pm.brand} •••• {pm.last4}
                        {pm.primary && <span className="ml-2 text-xs text-emerald-600">Primary</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">Expires {pm.exp}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => toast.info(`${pm.brand} managed`)}>Manage</Button>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="subscriptions">
          <SectionCard>
            <SectionHeader title="Subscription limits" description="Message usage against your plan limits" />
            <UsageRow label="AI minutes" used={plan.aiMinutesUsed} limit={plan.aiMinutes} icon={Gauge} />
            <UsageRow label="Calls" used={plan.callsUsed} limit={plan.callsIncluded} icon={PhoneCall} />
            <UsageRow label="Messages" used={1200} limit={plan.messagingCredits} icon={MessageCircle} />
          </SectionCard>
        </TabsContent>

        <TabsContent value="usage">
          <SectionCard>
            <SectionHeader title="Usage" description="Real-time resource usage versus plan limits" />
            <UsageRow label="Minutes used" used={plan.aiMinutesUsed} limit={plan.aiMinutes} icon={Gauge} />
            <UsageRow label="Messages used" used={1200} limit={plan.messagingCredits} icon={MessageCircle} />
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <UsersRound className="h-4 w-4 text-muted-foreground" /> Concurrent calls
              </div>
              <span className="text-sm text-muted-foreground">
                3 of <span className="tabular-nums">8</span> active
              </span>
            </div>
            <Progress value={37.5} />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  );
}

function CurrentPlanCard({ plan }: { plan: Plan }) {
  return (
    <div className="rounded-xl border border-primary bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <h3 className="text-base font-semibold">{plan.name}</h3>
            <StatusBadge variant="success">Active</StatusBadge>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(plan.monthlyCost)}/month · Renews Oct 1, 2025
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info("Manage subscription")}>Manage subscription</Button>
          <Button size="sm" onClick={() => toast.success("Upgrade plan")}><ArrowUpRight className="h-3.5 w-3.5" /> Upgrade</Button>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        <span>Upgrade or downgrade anytime. Changes prorated.</span>
      </div>
    </div>
  );
}

function UsageRow({ label, used, limit, icon: Icon }: { label: string; used: number; limit: number; icon: typeof Gauge }) {
  const pctNum = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div className="py-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Icon className="h-4 w-4 text-muted-foreground" /> {label}
        </div>
        <span className="text-sm text-muted-foreground">
          <span className="tabular-nums">{used}</span> of <span className="tabular-nums">{limit}</span>
          <span className="ml-2 text-xs tabular-nums text-muted-foreground">({pctNum}%)</span>
        </span>
      </div>
      <Progress value={pctNum} />
    </div>
  );
}
