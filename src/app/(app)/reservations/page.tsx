"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  List,
  CalendarRange,
  Clock,
  Users,
  Sparkles,
  Pin,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchReservations } from "@/services";
import { mockReservations, mockLocations } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";
import type { BookingStatus, BookingSource, Reservation } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const statusVariant: Record<BookingStatus, "success" | "warning" | "destructive" | "outline" | "violet"> = {
  confirmed: "success",
  pending: "warning",
  cancelled: "destructive",
  completed: "outline",
  waitlisted: "violet",
};

const dateOptions = ["All dates", "Today", "Tomorrow", "Yesterday", "This week"];
const locationOptions = ["All locations", "Main Dining Room", "Private Lounge", "Terrace"];
const statusOptions: (BookingStatus | "All statuses")[] = ["All statuses", "confirmed", "pending", "cancelled", "completed", "waitlisted"];
const sourceOptions: (BookingSource | "All sources")[] = ["All sources", "ai", "phone", "walk-in", "online"];

export default function ReservationsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["reservations"], queryFn: fetchReservations });
  const locations = mockLocations;
  const reservations = data ?? mockReservations;

  const [search, setSearch] = useState("");
  const [date, setDate] = useState("All dates");
  const [location, setLocation] = useState("All locations");
  const [status, setStatus] = useState<(BookingStatus | "All statuses")>("All statuses");
  const [source, setSource] = useState<(BookingSource | "All sources")>("All sources");
  const [cancelling, setCancelling] = useState<Reservation | null>(null);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (date !== "All dates" && r.date !== date) return false;
      if (location !== "All locations" && r.location !== location) return false;
      if (status !== "All statuses" && r.status !== status) return false;
      if (source !== "All sources" && r.source !== source) return false;
      if (search && !`${r.customerName} ${r.customerPhone} ${r.location}`.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
  }, [reservations, search, date, location, status, source]);

  return (
    <>
      <PageHeader
        title="Reservations"
        description="Manage dinner and event reservations across your locations."
        actions={
          <>
            <NewReservationDialog locations={locations} />
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted">
              <List className="h-4 w-4" />
              List
            </button>
          </>
        }
      />

      {/* View toggle */}
      <Tabs defaultValue="list">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="calendar"><CalendarRange className="h-4 w-4" /> Calendar</TabsTrigger>
            <TabsTrigger value="list"><List className="h-4 w-4" /> List</TabsTrigger>
            <TabsTrigger value="timeline"><Clock className="h-4 w-4" /> Timeline</TabsTrigger>
          </TabsList>
        </div>

        {/* Filters (apply to List view) */}
        <TabsContent value="calendar">
          <CalendarView reservations={filtered} />
        </TabsContent>

        <TabsContent value="list">
          <SectionCard className="p-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, location..." className="pl-8" />
              </div>
              <Select value={date} onValueChange={(v) => setDate(v ?? "")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dateOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={location} onValueChange={(v) => setLocation(v ?? "")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {locationOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus((v ?? "All statuses") as BookingStatus | "All statuses")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {statusOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={source} onValueChange={(v) => setSource((v ?? "All sources") as BookingSource | "All sources")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sourceOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </SectionCard>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <p className="text-sm text-muted-foreground">No reservations match your filters.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((r) => (
                <ReservationCard key={r.id} r={r} onCancel={() => setCancelling(r)} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineView reservations={filtered} />
        </TabsContent>
      </Tabs>

      {/* Cancel confirmation */}
      <Dialog open={!!cancelling} onOpenChange={(open) => { if (!open) setCancelling(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Cancel reservation?</DialogTitle>
            <DialogDescription>
              Cancel the reservation for {cancelling?.customerName} on {cancelling?.date} at {cancelling?.time}? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(null)}>Keep it</Button>
            <Button variant="destructive" onClick={() => setCancelling(null)}>Cancel reservation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

type ReservationType = Reservation;

function ReservationCard({ r, onCancel }: { r: ReservationType; onCancel: () => void }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold">{r.customerName}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{r.date} · {r.time}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" /> {r.guests} {r.guests === 1 ? "Guest" : "Guests"}
          </p>
        </div>
        <StatusBadge variant={statusVariant[r.status]} className="capitalize">{r.status}</StatusBadge>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Pin className="h-3.5 w-3.5" /> {r.location}{r.area ? ` · ${r.area}` : ""}
      </p>

      <div className="mt-3 flex items-center gap-2">
        {r.aiAssisted && (
          <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
            <Sparkles className="h-3 w-3" /> AI Assisted
          </span>
        )}
        <span className="text-xs text-muted-foreground capitalize">{r.source}</span>
        <span className="ml-auto text-xs font-medium tabular-nums">{r.revenue === 0 ? "—" : formatCurrency(r.revenue)}</span>
      </div>

      <div className="mt-4 flex gap-2 border-t pt-3">
        <Button variant="outline" size="sm" className="flex-1">View</Button>
        <Button variant="outline" size="sm" className="flex-1">Modify</Button>
        <Button variant="ghost" size="sm" onClick={onCancel} className="flex-1 text-rose-600 hover:text-rose-700">Cancel</Button>
      </div>
    </div>
  );
}

function CalendarView({ reservations }: { reservations: ReservationType[] }) {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const dayAbbr = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const highlighted = [4, 7, 12, 15, 18, 22, 26];
  const countFor = (day: number) => (day % 5 === 0 ? 2 : day % 7 === 0 ? 3 : day % 3 === 0 ? 1 : 0);

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="mb-4 grid grid-cols-7 gap-2">
        {dayAbbr.map((d) => (
          <div key={d} className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const isReserved = highlighted.includes(day);
          const count = countFor(day);
          return (
            <div
              key={day}
              className={cn(
                "flex min-h-[64px] flex-col items-center rounded-lg border p-1.5 text-sm",
                isReserved ? "border-primary/30 bg-primary/5" : "border-border/60 bg-muted/20"
              )}
            >
              <span className={cn("text-xs font-medium", isReserved && "font-semibold text-primary")}>{day}</span>
              {isReserved && (
                <div className="mt-auto flex flex-wrap justify-center gap-1">
                  {[...Array(Math.min(count, 3))].map((_, i) => (
                    <span key={i} className="h-1.5 w-1.5 rounded-full bg-primary" />
                  ))}
                </div>
              )}
              {isReserved && <span className="mt-1 text-[10px] text-muted-foreground">{count} res.</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        {reservations.length} reservations in this filter range. Click a date to view details (static placeholder).
      </p>
    </div>
  );
}

function TimelineView({ reservations }: { reservations: ReservationType[] }) {
  const groups = useMemo(() => {
    const map = new Map<string, ReservationType[]>();
    for (const r of reservations) {
      const arr = map.get(r.date) ?? [];
      arr.push(r);
      map.set(r.date, arr);
    }
    return Array.from(map.entries());
  }, [reservations]);

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">No reservations for the timeline.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map(([date, rs]) => (
        <SectionCard key={date}>
          <h3 className="mb-3 text-sm font-semibold">{date}</h3>
          <div className="space-y-0">
            {rs
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((r, i) => (
                <div key={r.id} className={cn("flex items-start gap-4 pb-3", i < rs.length - 1 && "border-b")}>
                  <div className="w-16 shrink-0 pt-0.5 text-sm font-semibold tabular-nums">{r.time}</div>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.customerName}</p>
                      <p className="text-xs text-muted-foreground">{r.guests} guests · {r.location}</p>
                    </div>
                    <div className="ml-auto">
                      <StatusBadge variant={statusVariant[r.status]} className="capitalize">{r.status}</StatusBadge>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

function NewReservationDialog({ locations }: { locations: { id: string; name: string }[] }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" />
        New Reservation
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Reservation</DialogTitle>
          <DialogDescription>Create a new booking. This form does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Customer name</Label>
            <Input placeholder="e.g. Jane Okafor" className="mt-1.5" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input placeholder="+234 ..." className="mt-1.5" />
          </div>
          <div>
            <Label>Guests</Label>
            <Input type="number" min={1} defaultValue={2} className="mt-1.5" />
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" className="mt-1.5" />
          </div>
          <div>
            <Label>Time</Label>
            <Input type="time" className="mt-1.5" />
          </div>
          <div className="sm:col-span-2">
            <Label>Location</Label>
            <Select>
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {locations.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Status</Label>
            <Select defaultValue="confirmed">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["confirmed", "pending", "waitlisted"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Create Reservation</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
