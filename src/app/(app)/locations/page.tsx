"use client";

import { useState } from "react";
import { Plus, MapPin, Phone, Clock, Users, Package, Bot, Plug, Settings } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchLocations } from "@/services";
import { mockLocations, mockServices } from "@/lib/mock-data";
import { formatCurrency, maskPhone } from "@/lib/format";
import type { Location, DayOfWeek } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionHeader } from "@/components/features/section";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

export default function LocationsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  const locations = data ?? mockLocations;
  const [selected, setSelected] = useState<Location | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const openLocation = (loc: Location) => {
    setSelected(loc);
    setSheetOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Locations"
        description="Manage your physical locations, phones, and AI routing."
        actions={<AddLocationDialog />}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Timezone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Calls</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={8}><Skeleton className="h-16 w-full" /></td></tr>
              ) : (
                locations.map((l) => (
                  <tr key={l.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{l.name}</p>
                          <p className="text-xs text-muted-foreground">{l.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{maskPhone(l.phone)}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{l.timezone}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant="success">{l.status === "active" ? "Active" : "Inactive"}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-sm tabular-nums">{l.calls}</td>
                    <td className="px-4 py-3 text-sm tabular-nums">{l.bookings}</td>
                    <td className="px-4 py-3 text-sm font-medium tabular-nums text-emerald-600">{formatCurrency(l.revenue)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button variant="outline" size="sm" onClick={() => openLocation(l)}>
                          <Settings className="h-3.5 w-3.5" /> Manage
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          {selected && <LocationDetail location={selected} />}
          <SheetFooter>
            <Button onClick={() => setSheetOpen(false)}>Done</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

const days: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

function LocationDetail({ location }: { location: Location }) {
  const locationServices = mockServices.filter((s) => s.locationId === location.id);

  const details: { icon: typeof Phone; label: string; value: string }[] = [
    { icon: Phone, label: "Phone", value: maskPhone(location.phone) },
    { icon: Clock, label: "Timezone", value: location.timezone },
    { icon: MapPin, label: "Address", value: location.address },
  ];

  return (
    <>
      <SheetHeader>
        <SheetTitle>{location.name}</SheetTitle>
        <SheetDescription>Location configuration overview</SheetDescription>
      </SheetHeader>

      <div className="grid grid-cols-1 gap-3 px-4">
        {details.map((d) => (
          <div key={d.label} className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
            <d.icon className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">{d.label}</p>
              <p className="text-sm font-medium">{d.value}</p>
            </div>
          </div>
        ))}
      </div>

      <SectionHeader title="Business hours" description="Weekly opening schedule" />
      <div className="space-y-1.5 px-4">
        {days.map((d) => (
          <div key={d} className="flex items-center justify-between text-sm">
            <span className="capitalize">{d}</span>
            <span className="text-muted-foreground">
              {d === "saturday" || d === "sunday" ? "09:00" : "08:00"} – {d === "saturday" || d === "sunday" ? "23:00" : "22:00"}
            </span>
          </div>
        ))}
      </div>

      <SectionHeader title="Phone routing" description="Incoming call handling" />
      <div className="space-y-1.5 px-4">
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
          <span className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-muted-foreground" /> Main line</span>
          <span className="text-muted-foreground">AI receptionist</span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
          <span className="flex items-center gap-2"><Users className="h-3.5 w-3.5 text-muted-foreground" /> Transfer target</span>
          <span className="text-muted-foreground">Front desk</span>
        </div>
      </div>

      <SectionHeader title="Staff" description="Team assigned to this location" />
      <div className="space-y-1.5 px-4">
        {["Amara (AI)", "Front Desk", "Host", "Manager"].map((s) => (
          <div key={s} className="flex items-center gap-2 rounded-lg border border-border p-2.5 text-sm">
            <Users className="h-3.5 w-3.5 text-muted-foreground" /> {s}
          </div>
        ))}
      </div>

      <SectionHeader title="Services" description="Services available here" />
      <div className="space-y-1.5 px-4">
        {locationServices.length > 0 ? (
          locationServices.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
              <span className="flex items-center gap-2"><Package className="h-3.5 w-3.5 text-muted-foreground" /> {s.name}</span>
              <span className="text-muted-foreground">{s.type}</span>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No services assigned to this location.</p>
        )}
      </div>

      <SectionHeader title="AI configuration" description="Receptionist behaviour" />
      <div className="space-y-3 px-4">
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
          <span className="flex items-center gap-2"><Bot className="h-3.5 w-3.5 text-muted-foreground" /> AI reception enabled</span>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
          <span>Upsell / cross-sell</span>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
          <span>Auto-confirm bookings</span>
          <Switch defaultChecked />
        </div>
      </div>

      <SectionHeader title="Integrations" description="Connected systems" />
      <div className="space-y-1.5 px-4">
        {["PMS", "Calendar", "CRM", "Payments"].map((i) => (
          <div key={i} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
            <span className="flex items-center gap-2"><Plug className="h-3.5 w-3.5 text-muted-foreground" /> {i}</span>
            <StatusBadge variant="success">Connected</StatusBadge>
          </div>
        ))}
      </div>
    </>
  );
}

function AddLocationDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" />
        Add Location
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Location</DialogTitle>
          <DialogDescription>Set up a new location. This form does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Location name</Label>
            <Input placeholder="e.g. Island Branch" className="mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <Label>Address</Label>
            <Input placeholder="Street, city" className="mt-1.5" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input placeholder="+234 ..." className="mt-1.5" />
          </div>
          <div>
            <Label>Timezone</Label>
            <Input defaultValue="Africa/Lagos" className="mt-1.5" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Add Location</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
