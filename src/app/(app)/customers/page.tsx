"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchCustomers } from "@/services";
import { mockCustomers } from "@/lib/mock-data";
import { formatCurrency, maskPhone, initials } from "@/lib/format";
import type { Customer } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard } from "@/components/features/section";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const statusOptionMap: Record<Customer["status"], { label: string; variant: "violet" | "success" | "default" | "secondary" }> = {
  vip: { label: "VIP", variant: "violet" },
  active: { label: "Active", variant: "success" },
  new: { label: "New", variant: "default" },
  churned: { label: "Churned", variant: "secondary" },
};

const statusFilterOptions = ["All statuses", "vip", "active", "new", "churned"] as const;
const sortOptions = ["Newest", "Highest value", "Most bookings", "Name A-Z"] as const;
const pageSize = 5;

export default function CustomersPage() {
  const { data, isLoading } = useQuery({ queryKey: ["customers"], queryFn: fetchCustomers });
  const customers = data ?? mockCustomers;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("All statuses");
  const [sort, setSort] = useState<string>("Newest");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let list = customers.filter((c) => {
      if (status !== "All statuses" && c.status !== status) return false;
      if (search && !`${c.name} ${c.email ?? ""} ${c.phone}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    if (sort === "Highest value") list = [...list].sort((a, b) => b.totalValue - a.totalValue);
    else if (sort === "Most bookings") list = [...list].sort((a, b) => b.bookings - a.bookings);
    else if (sort === "Name A-Z") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [customers, search, status, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const rows = filtered.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage your customer profiles, history, and preferences."
        actions={<NewCustomerDialog />}
      />

      <SectionCard className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search name, email, phone..." className="pl-8" />
          </div>
          <Select value={status} onValueChange={(v) => { setStatus(v ?? "All statuses"); setPage(0); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {statusFilterOptions.map((o) => <SelectItem key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v ?? "Newest")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {sortOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </SectionCard>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          {/* Mobile card view */}
          <ul className="divide-y divide-border md:hidden">
            {isLoading ? (
              <li><Skeleton className="h-20 w-full" /></li>
            ) : rows.length === 0 ? (
              <li className="px-4 py-12 text-center text-sm text-muted-foreground">No customers match your filters.</li>
            ) : (
              rows.map((c) => {
                const st = statusOptionMap[c.status];
                return (
                  <li key={c.id} className="flex items-center gap-3 px-4 py-4">
                    <Link href={`/customers/${c.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>{initials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium">{c.name}</p>
                          <StatusBadge variant={st.variant}>{st.label}</StatusBadge>
                        </div>
                        <p className="truncate text-xs tabular-nums text-muted-foreground">
                          {maskPhone(c.phone)} · {c.bookings} bookings
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {c.lastInteraction} ·{" "}
                          <span className={cn("font-medium", c.totalValue > 0 ? "text-emerald-600" : "text-muted-foreground")}>
                            {c.totalValue === 0 ? "—" : formatCurrency(c.totalValue)}
                          </span>
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
          {/* Desktop table */}
          <table className="hidden min-w-full divide-y divide-border md:table">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Last Interaction</th>
                <th className="px-4 py-3">Total Value</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6}><Skeleton className="h-16 w-full" /></td></tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">No customers match your filters.</td>
                </tr>
              ) : (
                rows.map((c) => {
                  const st = statusOptionMap[c.status];
                  return (
                    <tr key={c.id} className="hover:bg-accent/40">
                      <td className="px-4 py-3">
                        <Link href={`/customers/${c.id}`} className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>{initials(c.name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium hover:text-primary">{c.name}</p>
                            {c.email && <p className="text-xs text-muted-foreground">{c.email}</p>}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{maskPhone(c.phone)}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{c.bookings}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{c.lastInteraction}</td>
                      <td className={cn("px-4 py-3 text-sm font-medium tabular-nums", c.totalValue > 0 ? "text-emerald-600" : "text-muted-foreground")}>
                        {c.totalValue === 0 ? "—" : formatCurrency(c.totalValue)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant={st.variant}>{st.label}</StatusBadge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
          <span className="text-xs text-muted-foreground">
            Showing {rows.length} of {filtered.length} customers
          </span>
          <div className="flex gap-1.5">
            <button
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40"
              disabled={current === 0}
              onClick={() => setPage(Math.max(0, current - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="inline-flex items-center px-2 text-xs text-muted-foreground">
              {current + 1} / {pageCount}
            </span>
            <button
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-40"
              disabled={current >= pageCount - 1}
              onClick={() => setPage(Math.min(pageCount - 1, current + 1))}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function NewCustomerDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" />
        New Customer
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Customer</DialogTitle>
          <DialogDescription>Add a customer profile. This form does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Full name</Label>
            <Input placeholder="e.g. Ada Nwosu" className="mt-1.5" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input placeholder="+234 ..." className="mt-1.5" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" placeholder="name@example.com" className="mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <Label>Status</Label>
            <Select defaultValue="new">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["new", "active", "vip"].map((s) => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Create Customer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
