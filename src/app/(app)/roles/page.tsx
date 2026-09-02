"use client";

import { useState } from "react";
import { Plus, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchPermissionMatrix } from "@/services";
import { mockPermissionMatrix } from "@/lib/mock-data";
import type { PermissionMatrixRow, RoleName } from "@/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/features/page-header";
import { StatusBadge } from "@/components/features/status-badge";
import { SectionCard, SectionHeader } from "@/components/features/section";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

type RoleKey = RoleName | string;

interface RoleDef {
  key: RoleKey;
  label: string;
  description: string;
  builtIn?: boolean;
}

const DEFAULT_ROLES: RoleDef[] = [
  { key: "owner", label: "Owner", description: "Full access to everything.", builtIn: true },
  { key: "admin", label: "Admin", description: "Manage most settings and team members.", builtIn: true },
  { key: "manager", label: "Manager", description: "Operational access to their locations.", builtIn: true },
  { key: "staff", label: "Staff", description: "View and operate assigned resources.", builtIn: true },
];

const CUSTOM_ROLES: RoleDef[] = [
  { key: "billing", label: "Billing (custom)", description: "Billing and invoice access only" },
  { key: "support", label: "Support (custom)", description: "Conversation and customer access" },
];

const matrixTemplate = ["Calls", "Bookings", "AI Settings", "Billing", "Audit Logs", "Knowledge Base", "Team Management", "Integrations", "Messaging", "Customers", "Reports", "Invoices", "Payment Methods"];

const summaryText: Record<RoleKey, string> = {
  owner: "Owners have unrestricted access to every module, including billing, audit logs, and team management.",
  admin: "Admins can manage AI settings, team, integrations, and billing, but cannot be removed by other admins.",
  manager: "Managers operate within assigned locations with read/write on calls, bookings, and messaging.",
  staff: "Staff have limited access focused on day-to-day operations: calls, bookings, and messaging.",
  billing: "Custom role limited to billing, invoices, and payment methods.",
  support: "Custom role with access to conversations, customers, and bookings.",
};

export default function RolesPage() {
  const { data } = useQuery({ queryKey: ["permission-matrix"], queryFn: fetchPermissionMatrix });
  const matrix = data ?? mockPermissionMatrix;

  const roleState = useState<RoleKey>("owner");
  const activeRole = roleState[0];

  const enabled = (resource: string, role: RoleKey) => {
    if (role === "owner") return true;
    if (role === "admin") {
      return ["Calls", "Bookings", "AI Settings", "Billing", "Audit Logs", "Knowledge Base", "Team Management", "Integrations", "Messaging", "Reports", "Customers", "Invoices", "Payment Methods"].includes(resource);
    }
    if (role === "manager") return ["Calls", "Bookings", "Messaging", "Reports", "Customers"].includes(resource);
    if (role === "staff") return ["Calls", "Bookings", "Messaging", "Customers"].includes(resource);
    if (role === "billing") return ["Billing", "Invoices", "Payment Methods"].includes(resource);
    if (role === "support") return ["Calls", "Messaging", "Customers", "Bookings"].includes(resource);
    return false;
  };

  const allRoles = [...DEFAULT_ROLES, ...CUSTOM_ROLES];

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="Define what each role can access."
        actions={<NewRoleDialog />}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <SectionCard className="h-fit p-0">
          <div className="border-b px-4 py-3">
            <h3 className="text-sm font-semibold">Roles</h3>
          </div>
          <ul className="divide-y divide-border">
            {allRoles.map((r) => (
              <li key={r.key}>
                <button
                  onClick={() => roleState[1](r.key)}
                  className={cn(
                    "w-full px-4 py-3 text-left transition-colors hover:bg-accent/40",
                    activeRole === r.key && "bg-accent/60"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{r.label}</span>
                    {r.builtIn && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.description}</p>
                </button>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard className="h-fit">
          <SectionHeader
            title={allRoles.find((r) => r.key === activeRole)?.label ?? activeRole}
            description={summaryText[activeRole] ?? summaryText.owner}
            action={
              <Button size="sm" onClick={() => toast.success(`Permissions saved for ${activeRole}`)}>Save changes</Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/50">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Resource / Module</th>
                  <th className="px-4 py-3">Read</th>
                  <th className="px-4 py-3">Write</th>
                  <th className="px-4 py-3">Create</th>
                  <th className="px-4 py-3">Delete</th>
                  <th className="px-4 py-3">Allowed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allResources(matrix).map((resource) => {
                  const allowed = enabled(resource, activeRole);
                  return (
                    <tr key={resource} className="hover:bg-accent/40">
                      <td className="px-4 py-3 text-sm font-medium">{resource}</td>
                      {["Read", "Write", "Create", "Delete"].map((op) => (
                        <td key={op} className="px-4 py-3">
                          <Switch defaultChecked={allowed} size="sm" disabled={!allowed && op === "Read" ? false : activeRole === "owner"} />
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <StatusBadge variant={allowed ? "success" : "secondary"}>
                          {allowed ? "Allowed" : "Denied"}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </>
  );
}

function allResources(matrix: PermissionMatrixRow[]) {
  const base = matrix.map((r) => r.resource);
  const extras = matrixTemplate.filter((r) => !base.includes(r));
  return [...base, ...extras];
}

function NewRoleDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" /> New Role
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Role</DialogTitle>
          <DialogDescription>Define a custom role with tailored permissions.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>Role name</Label>
            <Input placeholder="e.g. Regional Manager" className="mt-1.5" />
          </div>
          <div>
            <Label>Description</Label>
            <Input placeholder="What can this role do?" className="mt-1.5" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button type="submit" onClick={() => toast.success("Role created")}>Create Role</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
