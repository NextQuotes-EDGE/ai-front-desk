"use client";

import { ArrowLeft, Copy, Archive, Trash2, Pencil, Tag, History, StickyNote } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { mockKnowledge } from "@/lib/mock-data";
import type { KnowledgeStatus } from "@/types";
import { toast } from "sonner";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

const statusVariant: Record<KnowledgeStatus, "success" | "warning" | "default" | "secondary"> = {
  published: "success",
  processing: "warning",
  draft: "default",
  archived: "secondary",
};

const sampleVersions = [
  { version: 3, updatedAt: "2 days ago", by: "Eleanor", note: "Updated FAQs" },
  { version: 2, updatedAt: "1 week ago", by: "David", note: "Added menu items" },
  { version: 1, updatedAt: "1 month ago", by: "Eleanor", note: "Initial creation" },
];

export default function KnowledgeDocPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const doc = mockKnowledge.find((d) => d.id === id);

  if (!doc) {
    return (
      <PageHeader
        title="Document not found"
        description={`No knowledge document exists with the id "${id}".`}
        actions={
          <Link href="/knowledge" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
            ← Back to Knowledge
          </Link>
        }
      />
    );
  }

  const wordCount = doc.content.split(/\s+/).filter(Boolean).length;

  return (
    <>
      <PageHeader
        title={doc.title}
        description={`${doc.category} · ${doc.type} · last updated ${doc.lastUpdated}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/knowledge" className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent">
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
          </div>
        }
      />

      <div className="flex flex-col gap-6">
        <SectionCard>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant={statusVariant[doc.status]} className="capitalize">{doc.status}</StatusBadge>
              <StatusBadge variant="outline">{doc.category}</StatusBadge>
              {doc.usedByAI && <StatusBadge variant="violet">Used by AI</StatusBadge>}
            </div>
            <div className="text-xs text-muted-foreground">
              {wordCount} words · v{doc.version} · by {doc.createdBy}
            </div>
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="flex flex-col gap-6">
            <SectionCard>
              <SectionHeader
                title="Document content"
                action={
                  <Button variant="outline" size="sm" onClick={() => toast.success("Document duplicated")}>
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </Button>
                }
              />
              <ScrollArea className="h-[360px] pr-4">
                <article className="space-y-3">
                  <h2 className="text-base font-semibold text-foreground">Overview</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{doc.content}</p>
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <h3 className="text-sm font-semibold">What the AI should remember</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Use this document to answer caller questions related to {doc.category.toLowerCase()}. Keep
                      content factual, concise, and up to date so the AI can cite it accurately.
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <h3 className="text-sm font-semibold">Related guidance</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      When quoting pricing or policies, always read the details back to the caller before confirming
                      any booking or commitment.
                    </p>
                  </div>
                </article>
              </ScrollArea>
            </SectionCard>

            <SectionCard>
              <SectionHeader title="Notes" description="Internal notes for your team" />
              <Textarea
                defaultValue=""
                placeholder="Add internal notes about this document..."
                className="min-h-28"
              />
              <div className="mt-3 flex justify-end">
                <Button size="sm" onClick={() => toast.success("Notes saved")}>
                  Save note
                </Button>
              </div>
            </SectionCard>
          </div>

          <div className="flex flex-col gap-6">
            <SectionCard>
              <SectionHeader title="Document info" />
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium capitalize">{doc.status}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Version</dt>
                  <dd className="font-medium">v{doc.version}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="font-medium">{doc.lastUpdated}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd className="font-medium">{doc.createdBy}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Source</dt>
                  <dd className="font-medium capitalize">{doc.type}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Used by AI</dt>
                  <dd className="font-medium">{doc.usedByAI ? "Yes" : "No"}</dd>
                </div>
              </dl>
            </SectionCard>

            <SectionCard>
              <SectionHeader title="Versions" />
              <div className="space-y-0">
                {sampleVersions.map((v, i) => (
                  <div key={v.version} className={i > 0 ? "border-t pt-3" : ""}>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                        <History className="h-3.5 w-3.5 text-muted-foreground" /> v{v.version}
                      </span>
                      <span className="text-xs text-muted-foreground">{v.updatedAt}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{v.note} · {v.by}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader title="Tags" />
              <div className="flex flex-wrap gap-2">
                {[doc.category.toLowerCase(), doc.type, "ai-face", "guest-facing"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-xs font-medium capitalize text-accent-foreground">
                    <Tag className="h-3 w-3" /> {t}
                  </span>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader
                title="Actions"
                action={
                  <StickyNote className="h-4 w-4 text-muted-foreground" />
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => toast.info("Edit mode (demo)")}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => toast.success("Document duplicated")}>
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </Button>
                <Button variant="outline" size="sm" onClick={() => toast("Document archived")}>
                  <Archive className="h-3.5 w-3.5" /> Archive
                </Button>
                <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700" onClick={() => toast.error("Document deleted (demo)")}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    </>
  );
}
