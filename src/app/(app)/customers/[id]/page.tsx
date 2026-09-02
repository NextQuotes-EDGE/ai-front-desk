"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Phone,
  Mail,
  MessageSquare,
  StickyNote,
  Tags as TagsIcon,
  DollarSign,
  Activity,
  User,
  HeartHandshake,
  BookOpen,
} from "lucide-react";
import { mockCustomers, mockReservations, mockCalls } from "@/lib/mock-data";
import { formatCurrency, maskPhone, initials } from "@/lib/format";
import type { Customer } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const statusOptionMap: Record<Customer["status"], { label: string; variant: "violet" | "success" | "default" | "secondary" }> = {
  vip: { label: "VIP", variant: "violet" },
  active: { label: "Active", variant: "success" },
  new: { label: "New", variant: "default" },
  churned: { label: "Churned", variant: "secondary" },
};

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const customerId = params?.id ?? "";
  const customer = mockCustomers.find((c) => c.id === customerId);

  if (!customer) {
    return (
      <PageHeader
        title="Customer not found"
        description={`No customer exists with the id "${customerId}".`}
        actions={
          <Link href="/customers" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
            ← Back to Customers
          </Link>
        }
      />
    );
  }

  const st = statusOptionMap[customer.status];
  const relatedReservations = mockReservations.filter((r) => r.customerName === customer.name);
  const conversations = mockCalls.filter((c) => c.callerName === customer.name);
  const sampleReservation = relatedReservations.length > 0 ? relatedReservations : [
    { id: "samp1", customerName: customer.name, customerPhone: customer.phone, date: "Today", time: "8:30 PM", guests: 2, location: "Main Dining Room", status: "confirmed" as const, source: "ai" as const, aiAssisted: true, revenue: 32000 },
  ];

  return (
    <>
      <PageHeader
        title={customer.name}
        description={`Customer since ${customer.lastInteraction}`}
        actions={
          <Link href="/customers" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
            ← Back to Customers
          </Link>
        }
      />

      {/* Header card */}
      <SectionCard>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="h-14 w-14">
              <AvatarFallback>{initials(customer.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{customer.name}</h2>
                <StatusBadge variant={st.variant}>{st.label}</StatusBadge>
              </div>
              <div className="mt-1 flex flex-col gap-0.5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-3">
                <span className="flex items-center gap-1">{maskPhone(customer.phone)}</span>
                {customer.email && (
                  <span className="flex items-center gap-1">{customer.email}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <div>
              <p className="text-xs text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold tabular-nums text-emerald-600">{formatCurrency(customer.totalValue)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm"><Phone className="h-3.5 w-3.5" /> Call</Button>
              <Button variant="outline" size="sm"><Mail className="h-3.5 w-3.5" /> Email</Button>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Tabs */}
      <Tabs defaultValue="profile">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="profile"><User className="h-4 w-4" /> Profile</TabsTrigger>
            <TabsTrigger value="contact"><Phone className="h-4 w-4" /> Contact</TabsTrigger>
            <TabsTrigger value="preferences"><HeartHandshake className="h-4 w-4" /> Preferences</TabsTrigger>
            <TabsTrigger value="consent"><BookOpen className="h-4 w-4" /> Consent</TabsTrigger>
            <TabsTrigger value="bookings"><Activity className="h-4 w-4" /> Bookings</TabsTrigger>
            <TabsTrigger value="conversations"><MessageSquare className="h-4 w-4" /> Conversations</TabsTrigger>
            <TabsTrigger value="notes"><StickyNote className="h-4 w-4" /> Notes</TabsTrigger>
            <TabsTrigger value="tags"><TagsIcon className="h-4 w-4" /> Tags</TabsTrigger>
            <TabsTrigger value="revenue"><DollarSign className="h-4 w-4" /> Revenue</TabsTrigger>
            <TabsTrigger value="timeline"><Activity className="h-4 w-4" /> Timeline</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="profile">
          <SectionCard>
            <SectionHeader title="Profile" description="Customer profile details" />
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <div>
                <span className="text-xs text-muted-foreground">Full name</span>
                <p className="mt-0.5 text-sm font-medium">{customer.name}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Phone</span>
                <p className="mt-0.5 text-sm font-medium">{maskPhone(customer.phone)}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Email</span>
                <p className="mt-0.5 text-sm font-medium">{customer.email || "—"}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Status</span>
                <div className="mt-1"><StatusBadge variant={st.variant}>{st.label}</StatusBadge></div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Total bookings</span>
                <p className="mt-0.5 text-sm font-medium">{customer.bookings}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Last interaction</span>
                <p className="mt-0.5 text-sm font-medium">{customer.lastInteraction}</p>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <span className="text-xs text-muted-foreground">Tags</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {customer.tags.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No tags</p>
                  ) : (
                    customer.tags.map((t) => (
                      <span key={t} className="inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{t}</span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="contact">
          <SectionCard>
            <SectionHeader title="Contact" description="Update contact details" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Phone</Label>
                <Input defaultValue={customer.phone} className="mt-1.5" />
              </div>
              <div>
                <Label>Email</Label>
                <Input defaultValue={customer.email ?? ""} className="mt-1.5" />
              </div>
              <div>
                <Label>Alternative phone</Label>
                <Input placeholder="+234 ..." className="mt-1.5" />
              </div>
              <div>
                <Label>Address</Label>
                <Input placeholder="Street, city" className="mt-1.5" />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button>Save changes</Button>
              <Button variant="outline"><Phone className="h-3.5 w-3.5" /> Call now</Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="preferences">
          <SectionCard>
            <SectionHeader title="Preferences" description="Dining and communication preferences" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              {customer.preferences || "No preferences recorded for this customer."}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs font-medium">Preferred seat</p>
                <p className="mt-1 text-sm text-muted-foreground">{customer.preferences || "Standard"}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs font-medium">Dietary notes</p>
                <p className="mt-1 text-sm text-muted-foreground">{customer.notes || "None recorded"}</p>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="consent">
          <SectionCard>
            <SectionHeader title="Consent" description="Marketing and messaging preferences" />
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">SMS marketing</p>
                  <p className="text-xs text-muted-foreground">Send promotional messages via SMS</p>
                </div>
                <Switch defaultChecked={customer.consentSms} />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium">Email marketing</p>
                  <p className="text-xs text-muted-foreground">Send promotional emails and offers</p>
                </div>
                <Switch defaultChecked={customer.consentEmail} />
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="bookings">
          <SectionCard>
            <SectionHeader title="Bookings" description="Recent reservations for this customer" />
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Guests</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sampleReservation.map((r) => (
                    <tr key={r.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3 text-sm">{r.date}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{r.time}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{r.guests}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{r.location}</td>
                      <td className="px-4 py-3"><StatusBadge variant={r.status === "confirmed" ? "success" : r.status === "cancelled" ? "destructive" : "warning"} className="capitalize">{r.status}</StatusBadge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {relatedReservations.length === 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                No direct reservation records matched this customer by name — showing a sample row.
              </p>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="conversations">
          <SectionCard>
            <SectionHeader title="Conversations" description="Recent calls handled with this customer" />
            {conversations.length === 0 ? (
              <div className="space-y-2">
                {[
                  { id: "d1", intent: "reservation", outcome: "booked", date: "3 days ago", duration: "02:14" },
                  { id: "d2", intent: "pricing", outcome: "answered", date: "2 weeks ago", duration: "01:40" },
                ].map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                    <div>
                      <p className="text-sm font-medium capitalize">{c.intent}</p>
                      <p className="text-xs text-muted-foreground">{c.date} · {c.duration}</p>
                    </div>
                    <StatusBadge variant={c.outcome === "booked" ? "success" : "default"} className="capitalize">{c.outcome}</StatusBadge>
                  </div>
                ))}
                <p className="pt-1 text-xs text-muted-foreground">
                  No matching call records were found by name — showing sample conversation rows.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
                    <div>
                      <p className="text-sm font-medium capitalize">{c.intent}</p>
                      <p className="text-xs text-muted-foreground">{c.date} · {c.duration}</p>
                    </div>
                    <StatusBadge variant={c.outcome === "booked" ? "success" : "default"} className="capitalize">{c.outcome ?? c.status}</StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="notes">
          <SectionCard>
            <SectionHeader title="Notes" description="Internal notes about this customer" />
            <Textarea rows={6} defaultValue={customer.notes ?? ""} placeholder="Add internal notes..." />
            <div className="mt-3 flex justify-end">
              <Button>Save note</Button>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="tags">
          <SectionCard>
            <SectionHeader title="Tags" description="Segmentation tags" />
            <div className="flex flex-wrap gap-2">
              {customer.tags.length === 0 ? (
                <span className="text-sm text-muted-foreground">No tags assigned.</span>
              ) : (
                customer.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-sm font-medium text-accent-foreground">
                    {t} <TagsIcon className="h-3 w-3" />
                  </span>
                ))
              )}
            </div>
            <div className="mt-4">
              <Label>Add tag</Label>
              <Input placeholder="e.g. Events, Business, VIP" className="mt-1.5" />
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="revenue">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SectionCard>
              <p className="text-xs font-medium text-muted-foreground">Total value</p>
              <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-600">{formatCurrency(customer.totalValue)}</p>
              <p className="mt-1 text-xs text-muted-foreground">Lifetime revenue for {customer.name}</p>
            </SectionCard>
            <SectionCard>
              <p className="text-xs font-medium text-muted-foreground">Average per booking</p>
              <p className="mt-1 text-3xl font-bold tabular-nums">
                {customer.bookings > 0 ? formatCurrency(Math.round(customer.totalValue / customer.bookings)) : "—"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Across {customer.bookings} bookings</p>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <SectionCard>
            <SectionHeader title="Timeline" description="Customer activity history" />
            <div className="space-y-0">
              {[
                { time: "Today", label: `Latest interaction — ${customer.lastInteraction}`, tone: "default" },
                { time: "2 weeks ago", label: "Made a reservation (AI assisted)", tone: "success" },
                { time: "1 month ago", label: "Updated marketing preferences", tone: "outline" },
                { time: "3 months ago", label: "First booking", tone: "outline" },
              ].map((e, i) => (
                <div key={i} className={cn("flex items-start gap-4 pb-4", i < 3 && "border-b")}>
                  <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", e.tone === "success" ? "bg-emerald-500" : e.tone === "default" ? "bg-primary" : "bg-muted-foreground/40")} />
                  <div>
                    <p className="text-sm font-medium">{e.label}</p>
                    <p className="text-xs text-muted-foreground">{e.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  );
}
