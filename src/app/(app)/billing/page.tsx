"use client";

import {
  CreditCard,
  Download,
  Gauge,
  PhoneCall,
  MessageCircle,
  UsersRound,
  ArrowUpRight,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchPlan, fetchInvoices } from "@/services";
import { mockPlan, mockInvoices } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import type { Invoice, Plan } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const invoiceStatusVariant: Record<Invoice["status"], "success" | "warning" | "destructive"> = {
  paid: "success",
  pending: "warning",
  overdue: "destructive",
};

const PAYMENT_METHODS = [
  { id: "pm1", brand: "Visa", last4: "4242", exp: "09/28", primary: true },
  { id: "pm2", brand: "Mastercard", last4: "5555", exp: "01/27", primary: false },
];

export default function BillingPage() {
  const { data: planData } = useQuery({ queryKey: ["plan"], queryFn: fetchPlan });
  const { data: invoicesData } = useQuery({ queryKey: ["invoices"], queryFn: fetchInvoices });

  const plan: Plan = planData ?? mockPlan;
  const invoices = invoicesData ?? mockInvoices;

  const usageMeters = [
    { label: "AI Minutes", used: plan.aiMinutesUsed, limit: plan.aiMinutes, icon: Gauge },
    { label: "Voice Minutes", used: 1762, limit: 5000, icon: PhoneCall },
    { label: "SMS", used: 1200, limit: plan.messagingCredits, icon: MessageCircle },
    { label: "Concurrent Lines", used: 3, limit: 8, icon: UsersRound },
  ];

  return (
    <>
      <PageHeader
        title="Billing"
        description="Your current plan, invoices, and billing details."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info("Managing subscription")}>Manage subscription</Button>
            <Button onClick={() => toast.success("Downloading latest invoice")}><Download className="h-4 w-4" /> Download invoice</Button>
          </>
        }
      />

      {/* Current plan */}
      <div className="rounded-xl border border-primary bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <h3 className="text-lg font-semibold">{plan.name} plan</h3>
              <StatusBadge variant="success">Active</StatusBadge>
            </div>
            <p className="text-sm text-muted-foreground">
              {formatCurrency(plan.monthlyCost)}/month · Billed monthly · Renews Oct 1, 2025
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => toast.info("Change billing cycle")}>Change cycle</Button>
            <Button size="sm" onClick={() => toast.success("Upgrading plan")}><ArrowUpRight className="h-3.5 w-3.5" /> Upgrade</Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {usageMeters.map((u) => (
            <div key={u.label}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <u.icon className="h-4 w-4 text-muted-foreground" /> {u.label}
                </div>
                <span className="text-sm text-muted-foreground">
                  <span className="tabular-nums">{u.used}</span> / <span className="tabular-nums">{u.limit}</span>
                  <span className="ml-2 text-xs tabular-nums text-muted-foreground">
                    ({Math.round((u.used / u.limit) * 100)}%)
                  </span>
                </span>
              </div>
              <Progress value={Math.min(100, (u.used / u.limit) * 100)} />
            </div>
          ))}
        </div>
      </div>

      {/* Invoices */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard className="p-0">
          <div className="border-b px-5 py-4">
            <h3 className="text-sm font-semibold">Billing history</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/50">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3 font-medium">{inv.id.toUpperCase()}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{inv.period}</td>
                    <td className="px-4 py-3 text-sm font-medium tabular-nums">{formatCurrency(inv.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={invoiceStatusVariant[inv.status]} className="capitalize">{inv.status}</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard>
            <SectionHeader title="Payment methods" description="Cards on file" />
            <div className="space-y-2">
              {PAYMENT_METHODS.map((pm) => (
                <div key={pm.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CreditCard className="h-4 w-4" />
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
            <Button variant="outline" className="mt-3" onClick={() => toast.success("Add payment method")}>Add card</Button>
          </SectionCard>

          <SectionCard>
            <SectionHeader title="Billing details" description="Invoice recipient" />
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Company</dt><dd className="font-medium">Grand Meridian Ltd</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Tax ID</dt><dd className="font-medium">RC 0012345</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Billing email</dt><dd className="font-medium">billing@grandmeridian.ng</dd></div>
              <Separator />
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Next renewal</dt>
                <dd className="font-medium">Oct 1, 2025</dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
