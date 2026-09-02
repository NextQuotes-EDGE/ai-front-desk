"use client";

import { Plus, Mail, EllipsisVertical, UserRound, KeyRound, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchTeam } from "@/services";
import { mockTeam } from "@/lib/mock-data";
import { initials } from "@/lib/format";
import type { RoleName } from "@/types";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";

const roleVariant: Record<RoleName, "violet" | "success" | "default" | "secondary"> = {
  owner: "violet",
  admin: "success",
  manager: "default",
  staff: "secondary",
};

const roleLabel: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Manager",
  staff: "Agent",
};

const statusVariant: Record<string, "success" | "warning" | "secondary"> = {
  active: "success",
  invited: "warning",
  suspended: "secondary",
};

export default function TeamPage() {
  const { data } = useQuery({ queryKey: ["team"], queryFn: fetchTeam });
  const members = data ?? mockTeam;

  return (
    <>
      <PageHeader
        title="Team"
        description="Manage your team members and their access."
        actions={<AddMemberDialog />}
      />

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted/50">
              <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Locations</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.map((m) => {
                const phone = m.email.split("@")[0] + "@guest";
                return (
                  <tr key={m.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback>{initials(m.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={roleVariant[m.role]}>{roleLabel[m.role]}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{m.location}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{phone}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={statusVariant[m.status] ?? "secondary"} className="capitalize">{m.status}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{m.lastActive}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {m.status === "invited" ? (
                          <Button variant="outline" size="sm" onClick={() => toast.success(`Invite sent to ${m.email}`)}>
                            <Mail className="h-3.5 w-3.5" /> Invite
                          </Button>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Actions" />}>
                              <EllipsisVertical className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => toast.success(`Editing ${m.name}`)}><UserRound className="h-4 w-4" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toast.info(`Permissions for ${m.name}`)}><KeyRound className="h-4 w-4" /> Permissions</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => toast.error(`Removed ${m.name}`)}><Trash2 className="h-4 w-4" /> Remove</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function AddMemberDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" /> Add Member
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Team Member</DialogTitle>
          <DialogDescription>Invite a colleague. This form does not persist in demo mode.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label>Name</Label>
            <Input placeholder="e.g. Ada Nwosu" className="mt-1.5" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" placeholder="name@example.com" className="mt-1.5" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input placeholder="+234 ..." className="mt-1.5" />
          </div>
          <div>
            <Label>Role</Label>
            <Select defaultValue="staff">
              <SelectTrigger className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["owner", "admin", "manager", "staff"] as const).map((r) => (
                  <SelectItem key={r} value={r}>{roleLabel[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit" onClick={() => toast.success("Invitation sent")}>Send Invite</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
