"use client";

import { useMemo } from "react";
import {
  Plus,
  Phone,
  MessageSquareText,
  MessagesSquare,
  MessageCircle,
  PhoneCall,
  EllipsisVertical,
  Smartphone,
  Globe,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchPhoneNumbers } from "@/services";
import type { PhoneNumber } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";

const CAPABILITIES = ["SMS", "Calling", "Fax", "MMS"] as const;

const statusVariant: Record<string, "success" | "warning" | "secondary"> = {
  active: "success",
  inactive: "secondary",
  suspended: "warning",
};

const ENRICHED: (PhoneNumber & {
  country: string;
  type: "local" | "toll-free";
  capabilities: string[];
  routing: string;
  displayStatus: "Active" | "Inactive" | "Suspended";
  smsCount: number;
})[] = [
  { id: "p1", number: "+234 803 000 1122", locationId: "l1", provider: "Twilio", status: "active", calls: 1284, forwarding: "AI Receptionist", country: "Nigeria (NG)", type: "local", capabilities: ["SMS", "Calling", "MMS"], routing: "AI Receptionist · Main Branch", displayStatus: "Active", smsCount: 3420 },
  { id: "p2", number: "+234 901 000 2233", locationId: "l2", provider: "Twilio", status: "active", calls: 862, forwarding: "AI Receptionist", country: "Nigeria (NG)", type: "local", capabilities: ["SMS", "Calling", "Fax", "MMS"], routing: "AI Receptionist · Hotel", displayStatus: "Active", smsCount: 2140 },
  { id: "p3", number: "+1 800 555 3344", locationId: "l3", provider: "VodaTalk", status: "active", calls: 540, forwarding: "AI Receptionist", country: "United States (US)", type: "toll-free", capabilities: ["SMS", "Calling"], routing: "AI Receptionist · Downtown Café", displayStatus: "Active", smsCount: 960 },
  { id: "p4", number: "+234 811 000 4455", locationId: "l1", provider: "VodaTalk", status: "paused", calls: 0, forwarding: "None", country: "Nigeria (NG)", type: "local", capabilities: ["SMS", "Calling", "MMS"], routing: "Unassigned", displayStatus: "Inactive", smsCount: 0 },
  { id: "p5", number: "+234 705 000 5566", locationId: "l2", provider: "Twilio", status: "paused", calls: 0, forwarding: "None", country: "Nigeria (NG)", type: "toll-free", capabilities: ["SMS", "Fax"], routing: "Unassigned", displayStatus: "Suspended", smsCount: 0 },
];

export default function PhoneNumbersPage() {
  useQuery({ queryKey: ["phone-numbers"], queryFn: fetchPhoneNumbers });
  const phoneNumbers = ENRICHED;

  const summary = useMemo(() => {
    const active = phoneNumbers.filter((p) => p.displayStatus === "Active").length;
    const inactive = phoneNumbers.filter((p) => p.displayStatus === "Inactive").length;
    return [
      { label: "Total numbers", value: String(phoneNumbers.length), icon: Phone, tone: "text-primary" },
      { label: "Active", value: String(active), icon: PhoneCall, tone: "text-emerald-600" },
      { label: "Inactive", value: String(inactive), icon: Smartphone, tone: "text-muted-foreground" },
      { label: "Messaging-only", value: String(phoneNumbers.filter((p) => p.capabilities.includes("SMS") && !p.capabilities.includes("Calling")).length), icon: MessageSquareText, tone: "text-violet-600" },
      { label: "SMS capable", value: String(phoneNumbers.filter((p) => p.capabilities.includes("SMS")).length), icon: MessageCircle, tone: "text-amber-600" },
      { label: "Calling capable", value: String(phoneNumbers.filter((p) => p.capabilities.includes("Calling")).length), icon: MessagesSquare, tone: "text-emerald-600" },
    ];
  }, [phoneNumbers]);

  return (
    <>
      <PageHeader
        title="Phone Numbers"
        description="Manage the phone numbers powering your AI receptionist and messaging."
        actions={<CreateNumberDialog />}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {summary.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <div className="mb-2 flex items-center gap-2">
              <s.icon className={cn("h-4 w-4", s.tone)} />
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Capabilities</th>
                <th className="px-4 py-3">Location routing</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {phoneNumbers.map((p) => (
                <tr key={p.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium tabular-nums">{p.number}</p>
                        <p className="text-xs text-muted-foreground capitalize">{p.provider}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5" />
                      {p.country}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={p.type === "toll-free" ? "violet" : "secondary"}>
                      {p.type}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {CAPABILITIES.map((c) => (
                        <span
                          key={c}
                          className={cn(
                            "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium",
                            p.capabilities.includes(c)
                              ? "bg-muted text-foreground"
                              : "bg-transparent text-muted-foreground/40 line-through"
                          )}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{p.routing}</td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={statusVariant[p.displayStatus] ?? "secondary"}>{p.displayStatus}</StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Actions" />}>
                          <EllipsisVertical className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => toast.success(`Assigned ${p.number}`)}>Assign</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast.success(`Configuring ${p.number}`)}>Configure</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => toast.error(`Unpublished ${p.number}`)}>Unpublish</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function CreateNumberDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" /> Create Number
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Phone Number</DialogTitle>
          <DialogDescription>Provision a new number. This does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Country</Label>
            <Select defaultValue="ng">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ng">Nigeria (NG)</SelectItem>
                <SelectItem value="us">United States (US)</SelectItem>
                <SelectItem value="uk">United Kingdom (UK)</SelectItem>
                <SelectItem value="gh">Ghana (GH)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Type</Label>
            <Select defaultValue="local">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="local">Local</SelectItem>
                <SelectItem value="toll-free">Toll-free</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Area code</Label>
            <Input placeholder="e.g. 803" className="mt-1.5" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit" onClick={() => toast.success("Phone number created")}>Create Number</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
