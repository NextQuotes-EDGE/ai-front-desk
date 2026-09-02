"use client";

import { useMemo, useState } from "react";
import { Link2, User, CalendarDays, CalendarRange, Stethoscope } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchAppointments } from "@/services";
import { mockAppointments } from "@/lib/mock-data";
import type { BookingStatus } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const statusVariant: Record<BookingStatus, "success" | "warning" | "destructive" | "outline" | "violet"> = {
  confirmed: "success",
  pending: "warning",
  cancelled: "destructive",
  completed: "outline",
  waitlisted: "violet",
};

const serviceOptions = ["All services", "Spa - Full Body Massage", "Haircut & Styling", "Manicure & Pedicure", "Spa - Deep Tissue"];
const staffOptions = ["All staff", "Ngozi", "Emeka", "Funke"];
const statusOptions: (BookingStatus | "All statuses")[] = ["All statuses", "confirmed", "pending", "cancelled", "completed", "waitlisted"];

export default function AppointmentsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["appointments"], queryFn: fetchAppointments });
  const appointments = data ?? mockAppointments;

  const [service, setService] = useState("All services");
  const [staff, setStaff] = useState("All staff");
  const [status, setStatus] = useState<(BookingStatus | "All statuses")>("All statuses");

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (service !== "All services" && a.service !== service) return false;
      if (staff !== "All staff" && a.staff !== staff) return false;
      if (status !== "All statuses" && a.status !== status) return false;
      return true;
    });
  }, [appointments, service, staff, status]);

  const staffList = useMemo(() => Array.from(new Set(appointments.map((a) => a.staff))), [appointments]);

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Schedule and manage appointments handled by your AI front desk."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Book Appointment
          </button>
        }
      />

      <Tabs defaultValue="day">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="day"><CalendarDays className="h-4 w-4" /> Day</TabsTrigger>
            <TabsTrigger value="week"><CalendarRange className="h-4 w-4" /> Week</TabsTrigger>
            <TabsTrigger value="month"><CalendarRange className="h-4 w-4" /> Month</TabsTrigger>
            <TabsTrigger value="staff"><User className="h-4 w-4" /> Staff</TabsTrigger>
            <TabsTrigger value="service"><Stethoscope className="h-4 w-4" /> Service</TabsTrigger>
          </TabsList>
        </div>

        {/* Filters apply to all views */}
        <SectionCard className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select value={service} onValueChange={(v) => setService(v ?? "")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {serviceOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={staff} onValueChange={(v) => setStaff(v ?? "")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {staffOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={(v) => setStatus((v ?? "All statuses") as BookingStatus | "All statuses")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {statusOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </SectionCard>

        <TabsContent value="day">
          <AppointmentsTable appointments={filtered} isLoading={isLoading} />
        </TabsContent>

        <TabsContent value="week">
          <WeekView appointments={filtered} days={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} />
        </TabsContent>

        <TabsContent value="month">
          <MonthView appointments={filtered} />
        </TabsContent>

        <TabsContent value="staff">
          <StaffView appointments={filtered} staffList={staffList} />
        </TabsContent>

        <TabsContent value="service">
          <ServiceView appointments={filtered} />
        </TabsContent>
      </Tabs>
    </>
  );
}

type AppointmentType = typeof mockAppointments[number];

function AppointmentsTable({ appointments, isLoading }: { appointments: AppointmentType[]; isLoading: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted/50">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Staff</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-16 w-full" /></td></tr>
            ) : appointments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">No appointments match your filters.</td>
              </tr>
            ) : (
              appointments.map((a) => (
                <tr key={a.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3 text-sm font-medium">{a.customerName}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.service}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.staff}</td>
                  <td className="px-4 py-3 text-sm tabular-nums">{a.date} · {a.time}</td>
                  <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">{a.duration} min</td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={statusVariant[a.status]} className="capitalize">{a.status}</StatusBadge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WeekView({ appointments, days }: { appointments: AppointmentType[]; days: string[] }) {
  const byDay: Record<string, AppointmentType[]> = {};
  for (const a of appointments) (byDay[a.date] ??= []).push(a);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
      {days.map((d) => {
        const list = byDay[d] ?? [];
        return (
          <div key={d} className="flex min-h-[220px] flex-col rounded-xl border border-border bg-card p-3 shadow-card">
            <h3 className="mb-2 text-xs font-semibold">{d}</h3>
            <div className="flex flex-1 flex-col gap-2">
              {list.length === 0 ? (
                <span className="text-xs text-muted-foreground">No appointments</span>
              ) : (
                list.map((a) => (
                  <div key={a.id} className="rounded-lg border border-border bg-muted/30 p-2">
                    <p className="text-xs font-medium tabular-nums">{a.time}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.service}</p>
                    <p className="text-[11px] text-muted-foreground">{a.staff}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MonthView({ appointments }: { appointments: AppointmentType[] }) {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const highlighted = [3, 6, 9, 13, 17, 21, 24, 28];
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="grid grid-cols-7 gap-2">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <div key={d} className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{d}</div>
        ))}
        {days.map((day) => {
          const active = highlighted.includes(day);
          const count = day % 4 === 0 ? 2 : 1;
          return (
            <div key={day} className={cn("flex min-h-[56px] flex-col items-center rounded-lg border p-1.5", active ? "border-primary/30 bg-primary/5" : "border-border/60 bg-muted/20")}>
              <span className={cn("text-xs font-medium", active && "font-semibold text-primary")}>{day}</span>
              {active && (
                <div className="mt-auto flex gap-0.5">
                  {[...Array(count)].map((_, i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-primary" />)}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{appointments.length} appointments visible in current filter.</p>
    </div>
  );
}

function StaffView({ appointments, staffList }: { appointments: AppointmentType[]; staffList: string[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {staffList.map((s) => {
        const items = appointments.filter((a) => a.staff === s);
        return (
          <SectionCard key={s}>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {s.slice(0, 1)}
              </div>
              <div>
                <h3 className="text-sm font-semibold">{s}</h3>
                <p className="text-xs text-muted-foreground">{items.length} appointments</p>
              </div>
            </div>
            <div className="space-y-2">
              {items.length === 0 ? (
                <p className="text-xs text-muted-foreground">No appointments</p>
              ) : (
                items.map((a) => (
                  <div key={a.id} className="rounded-lg border border-border bg-muted/30 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{a.customerName}</span>
                      <StatusBadge variant={statusVariant[a.status]} className="capitalize">{a.status}</StatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{a.service}</p>
                    <p className="text-xs text-muted-foreground">{a.date} · {a.time} · {a.duration} min</p>
                  </div>
                ))
              )}
            </div>
          </SectionCard>
        );
      })}
    </div>
  );
}

function ServiceView({ appointments }: { appointments: AppointmentType[] }) {
  const serviceList = Array.from(new Set(appointments.map((a) => a.service)));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link2 className="h-4 w-4" /> Grouped by service type
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {serviceList.map((svc) => {
          const items = appointments.filter((a) => a.service === svc);
          return (
            <SectionCard key={svc}>
              <h3 className="mb-3 text-sm font-semibold">{svc}</h3>
              <div className="space-y-2">
                {items.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No appointments for this service.</p>
                ) : (
                  items.map((a) => (
                    <div key={a.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-2.5">
                      <div>
                        <p className="text-sm font-medium">{a.customerName}</p>
                        <p className="text-xs text-muted-foreground">{a.date} · {a.time} · {a.duration} min</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">{a.staff}</p>
                        <StatusBadge variant={statusVariant[a.status]} className="capitalize">{a.status}</StatusBadge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}
