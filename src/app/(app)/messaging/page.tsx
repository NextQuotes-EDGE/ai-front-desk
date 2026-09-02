"use client";

import { useState } from "react";
import {
  MessagesSquare,
  FileText,
  Settings2,
  Send,
  Copy,
  Sparkles,
  Plus,
  WandSparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const initialThreads = [
  {
    id: "t1",
    number: "+234 803 123 4221",
    name: "Adaeze Okonkwo",
    snippet: "Perfect, thank you! See you at 7:30 PM.",
    time: "09:14",
    unread: true,
    messages: [
      { id: 1, from: "them", text: "Hi, I'd like to book a table for dinner tonight for four people.", time: "09:12" },
      { id: 2, from: "me", text: "Certainly! We have availability at 7:30 PM in the Main Dining Room. Shall I confirm?", time: "09:13", ai: true },
      { id: 3, from: "them", text: "Yes, that works. My name is Adaeze.", time: "09:13" },
      { id: 4, from: "me", text: "Perfect, thank you! See you at 7:30 PM. You'll receive a confirmation via SMS.", time: "09:14" },
    ],
  },
  {
    id: "t2",
    number: "+234 901 555 1887",
    name: "Unassigned",
    snippet: "What time is checkout tomorrow?",
    time: "08:40",
    unread: false,
    messages: [
      { id: 1, from: "them", text: "What time is checkout tomorrow?", time: "08:38" },
      { id: 2, from: "me", text: "Standard checkout is at 12:00 PM. Would you like a late checkout?", time: "08:39", ai: true },
    ],
  },
  {
    id: "t3",
    number: "+234 705 888 2450",
    name: "Chinedu Obi",
    snippet: "Great, please send the directions.",
    time: "Yesterday",
    unread: false,
    messages: [
      { id: 1, from: "them", text: "Can you confirm our booking for Saturday?", time: "Yesterday" },
      { id: 2, from: "me", text: "Confirmed! Table for 6 at 7:00 PM on Saturday.", time: "Yesterday", ai: true },
      { id: 3, from: "them", text: "Great, please send the directions.", time: "Yesterday" },
    ],
  },
];

const templates = [
  { id: "tm1", name: "Booking confirmation", category: "Booking", body: "Hi {name}, your reservation for {service} on {date} at {time} is confirmed. Reply STOP to opt out.", used: 184, status: "Active" },
  { id: "tm2", name: "Appointment reminder", category: "Reminder", body: "Reminder: Your appointment at {business} is tomorrow at {time}. Reply to reschedule.", used: 96, status: "Active" },
  { id: "tm3", name: "Payment request", category: "Payments", body: "Hi {name}, here is your payment link for your deposit: {link}", used: 41, status: "Active" },
  { id: "tm4", name: "Thank you", category: "Follow-up", body: "Thank you for choosing {business}! We look forward to seeing you again.", used: 63, status: "Draft" },
];

export default function MessagingPage() {
  const [threads, setThreads] = useState(initialThreads);
  const [activeId, setActiveId] = useState(initialThreads[0].id);
  const [draft, setDraft] = useState("");

  const active = threads.find((t) => t.id === activeId)!;

  const markRead = (id: string) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
  };

  const sendMessage = () => {
    if (!draft.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeId
          ? { ...t, messages: [...t.messages, { id: t.messages.length + 1, from: "me", text: draft, time: "now" }], snippet: draft }
          : t
      )
    );
    setDraft("");
    toast.success("Message sent");
  };

  return (
    <>
      <PageHeader
        title="Messaging"
        description="Manage conversations, SMS templates, and messaging settings."
      />

      <Tabs defaultValue="conversations">
        <div className="overflow-x-auto">
          <TabsList variant="line" className="h-9 border-b">
            <TabsTrigger value="conversations"><MessagesSquare className="h-4 w-4" /> Conversations</TabsTrigger>
            <TabsTrigger value="templates"><FileText className="h-4 w-4" /> Templates</TabsTrigger>
            <TabsTrigger value="settings"><Settings2 className="h-4 w-4" /> Settings</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="conversations">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
            <SectionCard className="p-0">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-semibold">Inbox</h3>
              </div>
              <ul className="max-h-[520px] divide-y divide-border overflow-y-auto">
                {threads.map((t) => (
                  <li
                    key={t.id}
                    onClick={() => { setActiveId(t.id); markRead(t.id); }}
                    className={cn(
                      "cursor-pointer px-4 py-3 transition-colors hover:bg-accent/40",
                      activeId === t.id && "bg-accent/60"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{t.name}</span>
                      <span className="text-[11px] text-muted-foreground">{t.time}</span>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">{t.number}</span>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{t.snippet}</p>
                    {t.unread && <span className="mt-1 inline-block h-2 w-2 rounded-full bg-primary" />}
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard className="flex flex-col p-0">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">{active.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">{active.number}</p>
                </div>
                <StatusBadge variant="success">SMS channel</StatusBadge>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: 440 }}>
                {active.messages.map((m) => (
                  <div key={m.id} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[75%] rounded-lg px-3 py-2 text-sm",
                        m.from === "me" ? "bg-primary text-primary-foreground" : "bg-muted"
                      )}
                    >
                      {m.from === "me" && m.ai && (
                        <div className="mb-1 flex items-center gap-1 text-[11px] opacity-80">
                          <Sparkles className="h-3 w-3" /> AI draft
                        </div>
                      )}
                      <p>{m.text}</p>
                      <p className={cn("mt-1 text-[10px]", m.from === "me" ? "text-primary-foreground/70" : "text-muted-foreground")}>
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-end gap-2 border-t p-3">
                <Button variant="outline" size="icon" onClick={() => toast.success("Opening AI assistant")} title="AI assist">
                  <WandSparkles className="h-4 w-4" />
                </Button>
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                  placeholder="Type a message..."
                  className="flex-1"
                />
                <Button onClick={sendMessage}>
                  <Send className="h-4 w-4" /> Send
                </Button>
              </div>
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <SectionHeader
            title="SMS templates"
            description="Reusable messages for common scenarios"
            action={
              <Button variant="outline" size="sm" onClick={() => toast.success("Template editor opened")}>
                <Plus className="h-3.5 w-3.5" /> New Template
              </Button>
            }
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {templates.map((t) => (
              <div key={t.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.used} used · {t.status}
                    </p>
                  </div>
                  <StatusBadge variant={t.category === "Booking" ? "success" : t.category === "Payments" ? "violet" : "secondary"}>
                    {t.category}
                  </StatusBadge>
                </div>
                <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">{t.body}</p>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => toast.success(`Editing ${t.name}`)}>
                    <FileText className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => toast.success(`Duplicated ${t.name}`)}>
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard>
              <SectionHeader title="Auto-reply" description="Automatic responses for common keywords" />
              <SettingRow label="Enable auto-reply" sub="Reply automatically when a keyword matches." defaultChecked />
              <SettingRow label="Read receipts" sub="Request delivery and read confirmations." defaultChecked />
              <SettingRow label="Working hours only" sub="Limit auto-replies to business hours." />
            </SectionCard>

            <SectionCard>
              <SectionHeader title="Keywords" description="Map keywords to automatic responses" />
              {[
                { kw: "PRICE", resp: "Our rates start from ₦65K for a Deluxe Room." },
                { kw: "OPEN", resp: "We're open Mon–Sun, 8 AM – 11 PM." },
                { kw: "BOOK", resp: "To book, reply with your preferred date and time." },
              ].map((k) => (
                <div key={k.kw} className="mb-2 flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
                  <span className="rounded bg-muted px-2 py-0.5 font-medium">{k.kw}</span>
                  <span className="ml-3 flex-1 truncate text-muted-foreground">{k.resp}</span>
                  <Button variant="ghost" size="icon-sm" onClick={() => toast.info(`Editing keyword ${k.kw}`)}>
                    <FileText className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </SectionCard>

            <SectionCard className="lg:col-span-2">
              <SectionHeader title="Carrier settings" description="SMS delivery and carrier configuration" />
              <SettingRow label="Fallback to MMS for long messages" />
              <SettingRow label="Enable WhatsApp channel" defaultChecked />
              <SettingRow label="Route via primary carrier" defaultChecked />
            </SectionCard>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

function SettingRow({ label, sub, defaultChecked }: { label: string; sub?: string; defaultChecked?: boolean }) {
  return (
    <>
      <div className="flex items-center justify-between py-2">
        <div>
          <p className="text-sm font-medium">{label}</p>
          {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
        <Switch defaultChecked={defaultChecked} />
      </div>
      <Separator />
    </>
  );
}
