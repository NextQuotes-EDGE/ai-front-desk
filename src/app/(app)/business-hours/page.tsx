"use client";

import { useState } from "react";
import { CalendarRange, Clock, Save, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { DayOfWeek } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const days: DayOfWeek[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const defaultHours: Record<DayOfWeek, { open: boolean; segments: { open: string; close: string }[]; note?: string }> = {
  monday: { open: true, segments: [{ open: "08:00", close: "22:00" }] },
  tuesday: { open: true, segments: [{ open: "08:00", close: "22:00" }] },
  wednesday: { open: true, segments: [{ open: "08:00", close: "22:00" }] },
  thursday: { open: true, segments: [{ open: "08:00", close: "22:00" }] },
  friday: { open: true, segments: [{ open: "08:00", close: "23:00" }, { open: "08:00", close: "12:00" }], note: "Split: morning brunch & evening dinner" },
  saturday: { open: true, segments: [{ open: "09:00", close: "23:00" }] },
  sunday: { open: true, segments: [{ open: "09:00", close: "23:00" }] },
};

const timeOptions = Array.from({ length: 31 }, (_, i) => {
  const h = Math.floor(i / 2) + 7;
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

interface DayState {
  open: boolean;
  segments: { open: string; close: string }[];
  note?: string;
}

export default function BusinessHoursPage() {
  const [schedule, setSchedule] = useState<Record<DayOfWeek, DayState>>(defaultHours);

  const toggleDay = (day: DayOfWeek) => {
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], open: !prev[day].open } }));
  };

  const updateSegment = (day: DayOfWeek, index: number, field: "open" | "close", value: string) => {
    setSchedule((prev) => {
      const segments = prev[day].segments.map((s, i) => (i === index ? { ...s, [field]: value } : s));
      return { ...prev, [day]: { ...prev[day], segments } };
    });
  };

  const addSegment = (day: DayOfWeek) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], segments: [...prev[day].segments, { open: "12:00", close: "15:00" }] },
    }));
  };

  const removeSegment = (day: DayOfWeek, index: number) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], segments: prev[day].segments.filter((_, i) => i !== index) },
    }));
  };

  const setNote = (day: DayOfWeek, note: string) => {
    setSchedule((prev) => ({ ...prev, [day]: { ...prev[day], note } }));
  };

  const save = () => {
    toast.success("Business hours saved");
  };

  return (
    <>
      <PageHeader
        title="Business Hours"
        description="Set your opening hours per day. The AI receptionist uses these to route calls and check availability."
        actions={
          <Button onClick={save}>
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        }
      />

      <SectionCard>
        <SectionHeader
          title="Weekly schedule"
          description="Weekly schedule"
          action={
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarRange className="h-3.5 w-3.5" /> Holidays and timezone can be configured per location.
            </span>
          }
        />

        <div className="space-y-2">
          {days.map((day) => {
            const d = schedule[day];
            return (
              <div key={day} className={cn("rounded-lg border border-border p-3", !d.open && "bg-muted/30")}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Switch checked={d.open} onCheckedChange={() => toggleDay(day)} />
                    <span className={cn("text-sm font-semibold capitalize", !d.open && "text-muted-foreground line-through")}>
                      {day}
                    </span>
                  </div>
                  {d.open && d.segments.length < 2 && (
                    <Button variant="outline" size="xs" onClick={() => addSegment(day)}>
                      <Plus className="h-3 w-3" /> Split shift
                    </Button>
                  )}
                </div>

                {d.open ? (
                  <div className="mt-3 space-y-2">
                    {d.segments.map((seg, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{i + 1}</span>
                        <Select value={seg.open} onValueChange={(v) => updateSegment(day, i, "open", v ?? seg.open)}>
                          <SelectTrigger size="sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {timeOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <span className="text-xs text-muted-foreground">to</span>
                        <Select value={seg.close} onValueChange={(v) => updateSegment(day, i, "close", v ?? seg.close)}>
                          <SelectTrigger size="sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {timeOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        {d.segments.length > 1 && (
                          <Button variant="ghost" size="xs" onClick={() => removeSegment(day, i)} aria-label="Remove shift">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <div className="flex items-center gap-2 pt-1">
                      <Input
                        placeholder="Optional note (e.g. holiday, split service)"
                        value={d.note ?? ""}
                        onChange={(e) => setNote(day, e.target.value)}
                        className="max-w-sm text-xs"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">Closed</p>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>

      <p className="text-xs text-muted-foreground">
        Note: Timezone and holiday exceptions are configured on the Locations page.
      </p>
    </>
  );
}
