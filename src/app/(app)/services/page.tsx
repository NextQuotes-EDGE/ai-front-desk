"use client";

import { useState } from "react";
import { Plus, Pencil, Archive, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchServices } from "@/services";
import { mockServices } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import type { ServiceType } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const typeVariant: Record<ServiceType, "default" | "success" | "warning" | "violet" | "secondary" | "outline"> = {
  table: "default",
  room: "violet",
  appointment: "success",
  event: "warning",
  package: "outline",
  addon: "secondary",
};

export default function ServicesPage() {
  const { data, isLoading } = useQuery({ queryKey: ["services"], queryFn: fetchServices });
  const services = data ?? mockServices;

  return (
    <>
      <PageHeader
        title="Services"
        description="Products, rooms, and appointment services offered by your business."
        actions={<AddServiceDialog />}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3">AI Visible</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={8}><Skeleton className="h-16 w-full" /></td></tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.description}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={typeVariant[s.type]} className="capitalize">{s.type}</StatusBadge>
                    </td>
                    <td className={cn("px-4 py-3 text-sm font-medium tabular-nums", s.price > 0 ? "text-emerald-600" : "text-muted-foreground")}>
                      {s.price === 0 ? "—" : formatCurrency(s.price)}
                    </td>
                    <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                      {s.duration === 0 ? "—" : `${s.duration} min`}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{s.availability}</td>
                    <td className="px-4 py-3">
                      <Switch size="sm" defaultChecked={s.aiVisible} />
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1">
                        {s.price > 0 ? (
                          <StatusBadge variant="success">Available</StatusBadge>
                        ) : (
                          <StatusBadge variant="secondary">Bookable</StatusBadge>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="xs"><Pencil className="h-3 w-3" /> Edit</Button>
                        <Button variant="ghost" size="xs" className="text-muted-foreground"><Archive className="h-3 w-3" /> Archive</Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5" /> Services marked {"AI Visible"} can be booked or offered by the AI receptionist during calls.
      </p>
    </>
  );
}

function AddServiceDialog() {
  const [type, setType] = useState<ServiceType>("appointment");
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" />
        Add Service
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Service</DialogTitle>
          <DialogDescription>Create a new service offering. This form does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Service name</Label>
            <Input placeholder="e.g. Spa - Hot Stone" className="mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Input placeholder="Short description" className="mt-1.5" />
          </div>
          <div>
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => setType((v ?? "appointment") as ServiceType)}>
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["table", "room", "appointment", "event", "package", "addon"] as ServiceType[]).map((t) => (
                  <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Price (₦)</Label>
            <Input type="number" min={0} placeholder="0" className="mt-1.5" />
          </div>
          <div>
            <Label>Duration (min)</Label>
            <Input type="number" min={0} placeholder="60" className="mt-1.5" />
          </div>
          <div>
            <Label>Availability</Label>
            <Input placeholder="Mon-Sun" className="mt-1.5" />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3 sm:col-span-2">
            <div>
              <p className="text-sm font-medium">AI Visible</p>
              <p className="text-xs text-muted-foreground">Let the AI receptionist offer this service</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Add Service</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
