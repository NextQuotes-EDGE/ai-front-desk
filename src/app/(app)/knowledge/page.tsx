"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, MoreHorizontal, BookOpen, ArrowUpDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchKnowledge } from "@/services";
import { mockKnowledge } from "@/lib/mock-data";
import type { KnowledgeDoc, KnowledgeStatus } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard } from "@/components/features/section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const statusVariant: Record<KnowledgeStatus, "success" | "warning" | "default" | "secondary"> = {
  published: "success",
  processing: "warning",
  draft: "default",
  archived: "secondary",
};

const categoryOptions = ["All categories", "FAQs", "Menus", "Pricing", "Policies", "Services", "Events"];
const sortOptions = ["Newest", "Oldest", "Title A–Z"];

export default function KnowledgePage() {
  const { data, isLoading } = useQuery({ queryKey: ["knowledge"], queryFn: fetchKnowledge });
  const docs = data ?? mockKnowledge;

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("Newest");

  const filtered = useMemo(() => {
    let list = [...docs];
    if (category !== "All categories") list = list.filter((d) => d.category === category);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((d) => `${d.title} ${d.content}`.toLowerCase().includes(q));
    }
    if (sort === "Title A–Z") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [docs, search, category, sort]);

  return (
    <>
      <PageHeader
        title="Knowledge"
        description="Documents that train and answer your AI receptionist."
        actions={<NewKnowledgeDialog />}
      />

      <SectionCard className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or content..."
              className="pl-8"
            />
          </div>
          <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {categoryOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v ?? "")}>
            <SelectTrigger>
              <span className="inline-flex items-center gap-1.5"><ArrowUpDown className="h-3.5 w-3.5" /> <SelectValue /></span>
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" /> {filtered.length} document{filtered.length === 1 ? "" : "s"} total
          </span>
        </div>
      </SectionCard>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">No knowledge documents match your filters.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((doc) => (
            <KnowledgeCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </>
  );
}

function KnowledgeCard({ doc }: { doc: KnowledgeDoc }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <StatusBadge variant={statusVariant[doc.status]} className="capitalize">{doc.status}</StatusBadge>
        <KnowledgeMenu />
      </div>

      <Link href={`/knowledge/${doc.id}`} className="group mt-3 flex-1">
        <h3 className="text-sm font-bold group-hover:text-primary">{doc.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{doc.content}</p>
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge variant="outline">{doc.category}</StatusBadge>
        {doc.usedByAI && (
          <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
            Used by AI
          </span>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Versions</dt>
          <dd className="mt-0.5 font-medium">{doc.version}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Owner</dt>
          <dd className="mt-0.5 truncate font-medium">{doc.createdBy}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Updated</dt>
          <dd className="mt-0.5 font-medium">{doc.lastUpdated}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Source</dt>
          <dd className="mt-0.5 capitalize font-medium">{doc.type}</dd>
        </div>
      </dl>
    </div>
  );
}

function KnowledgeMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Document actions" />}>
        <MoreHorizontal className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Archive</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NewKnowledgeDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" /> New Knowledge
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New Knowledge Document</DialogTitle>
          <DialogDescription>Create a new document. This does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label>Title</Label>
            <Input placeholder="e.g. Check-in & Check-out Times" className="mt-1.5" />
          </div>
          <div>
            <Label>Category</Label>
            <Select defaultValue="FAQs">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["FAQs", "Menus", "Pricing", "Policies", "Services", "Events"].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Content</Label>
            <Textarea placeholder="What should the AI know about this topic?" className="mt-1.5 min-h-32" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit">Create Document</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
