"use client";

import {
  Plus,
  MoreHorizontal,
  MessageSquare,
  ArrowDown,
  GitFork,
  BookOpen,
  CalendarCheck,
  PhoneForwarded,
  PhoneOff,
  MessageCircle,
  Languages,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { mockFlows, escalationRules } from "@/lib/mock-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

const intentCards = [
  {
    intent: "Reservation",
    activation: "Booking keywords: table, book, reserve",
    response: "Confirm availability, date, time, and party size, then create the booking.",
    actions: ["Book"],
    language: "English (Nigeria)",
  },
  {
    intent: "Pricing",
    activation: "Keywords: how much, price, cost",
    response: "Answer from the knowledge base, then offer to check availability.",
    actions: ["Answer"],
    language: "English (Nigeria)",
  },
  {
    intent: "Appointment",
    activation: "Keywords: appointment, spa, booking slot",
    response: "Offer available slots and schedule the appointment.",
    actions: ["Book"],
    language: "English (Nigeria)",
  },
  {
    intent: "Complaint",
    activation: "Negative sentiment or escalation keywords",
    response: "Acknowledge, apologise, and transfer to a human manager.",
    actions: ["Transfer"],
    language: "English (Nigeria)",
  },
];

const actionVariant: Record<string, string> = {
  Book: "bg-emerald-50 text-emerald-700",
  Transfer: "bg-rose-50 text-rose-700",
  Answer: "bg-violet-50 text-violet-700",
  End: "bg-muted text-muted-foreground",
  "Send SMS": "bg-sky-50 text-sky-700",
};

export default function FlowsPage() {
  const flow = mockFlows[0];

  return (
    <>
      <PageHeader
        title="Conversation Flows"
        description="Visual rules that decide how your AI receptionist handles each call."
        actions={<NewFlowDialog />}
      />

      <SectionCard>
        <SectionHeader
          title={flow.name}
          description={`v${flow.version} · ${flow.updatedAt} · drag and drop to build in the visual editor`}
          action={
            <span className="inline-flex items-center gap-2">
              <StatusBadge variant="success" className="capitalize">{flow.status}</StatusBadge>
              <Button variant="outline" size="sm" onClick={() => toast.info("Opening visual editor (demo)")}>
                <GitFork className="h-3.5 w-3.5" /> Open editor
              </Button>
            </span>
          }
        />

        {/* Greeting node */}
        <FlowNode
          icon={MessageSquare}
          tone="text-primary"
          title="Default greeting"
          meta="Every call starts here"
          description="Good [time of day], thank you for calling. This is Amara, your AI receptionist. How may I assist?"
        />
        <NodeDivider label="Identify intent" />

        {/* Intent nodes */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {intentCards.map((card) => (
            <IntentCard key={card.intent} {...card} />
          ))}
        </div>
        <NodeDivider label="Fallback & handoff" />

        {/* Fallback node */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FlowNode
            icon={AlertTriangle}
            tone="text-amber-600"
            title="Fallback behavior"
            meta="When no intent matches"
            description="Ask a clarifying question. If still unsure after two attempts, offer to transfer to a human."
          />
          <FlowNode
            icon={CheckCircle2}
            tone="text-emerald-600"
            title="Successful resolution"
            meta="Booking confirmed / answered"
            description="Play confirmation, send an SMS summary if requested, and offer a callback if needed."
          />
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader
          title="Escalation & Handoff Rules"
          description="When calls should be escalated to a human"
        />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Timing</th>
                <th className="px-4 py-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {escalationRules.map((r, i) => (
                <tr key={r.id ?? i} className="hover:bg-accent/40">
                  <td className="px-4 py-3 text-sm font-medium">{r.condition}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{r.action}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{["Immediate", "During call", "Next available", "Same day", "Immediate"][i % 5]}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={i === 1 ? 3 : i < 2 ? 2 : 1} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard>
        <SectionHeader title="Default actions" description="Quick actions the AI can take" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {["Book", "Transfer", "End", "Send SMS"].map((a) => (
            <div key={a} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
              <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium", actionVariant[a])}>
                <ActionIcon action={a} /> {a}
              </span>
              <StatusBadge variant="success">Enabled</StatusBadge>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

function PriorityBadge({ priority }: { priority: number }) {
  if (priority >= 3) return <StatusBadge variant="destructive">High</StatusBadge>;
  if (priority === 2) return <StatusBadge variant="warning">Medium</StatusBadge>;
  return <StatusBadge variant="default">Low</StatusBadge>;
}

function ActionIcon({ action }: { action: string }) {
  switch (action) {
    case "Book":
      return <CalendarCheck className="h-3 w-3" />;
    case "Transfer":
      return <PhoneForwarded className="h-3 w-3" />;
    case "End":
      return <PhoneOff className="h-3 w-3" />;
    case "Send SMS":
      return <MessageCircle className="h-3 w-3" />;
    default:
      return <BookOpen className="h-3 w-3" />;
  }
}

function FlowNode({
  icon: Icon,
  tone,
  title,
  meta,
  description,
}: {
  icon: typeof MessageSquare;
  tone: string;
  title: string;
  meta: string;
  description: string;
}) {
  return (
    <div className="relative flex items-start gap-4 rounded-xl border border-border bg-muted/30 p-4">
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted", tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold">{title}</h4>
          <div className="flex-1" />
          <CardMenu />
        </div>
        <p className="text-xs text-muted-foreground">{meta}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function IntentCard({
  intent,
  activation,
  response,
  actions,
  language,
}: {
  intent: string;
  activation: string;
  response: string;
  actions: string[];
  language: string;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold">{intent}</h4>
        <CardMenu />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Activation:</span> {activation}
      </p>
      <p className="mt-1.5 flex-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Response:</span> {response}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
        {actions.map((a) => (
          <span key={a} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", actionVariant[a])}>
            <ActionIcon action={a} /> {a}
          </span>
        ))}
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Languages className="h-3 w-3" /> {language}
        </span>
      </div>
    </div>
  );
}

function NodeDivider({ label }: { label: string }) {
  return (
    <div className="my-4 flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
      <span className="h-px w-10 bg-border" />
      <ArrowDown className="h-3.5 w-3.5" />
      <span>{label}</span>
      <ArrowDown className="h-3.5 w-3.5" />
      <span className="h-px w-10 bg-border" />
    </div>
  );
}

function CardMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label="Flow actions" />}>
        <MoreHorizontal className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuItem onClick={() => toast.info("Edit flow step (demo)")}>Edit</DropdownMenuItem>
        <DropdownMenuItem onClick={() => toast.success("Step duplicated")}>Duplicate</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NewFlowDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" /> New Flow
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Conversation Flow</DialogTitle>
          <DialogDescription>Create a new flow. This does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center py-4 text-muted-foreground">
          Nothing to configure yet — add rules in the visual editor.
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Create Flow</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
