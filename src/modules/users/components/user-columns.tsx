"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, Shield } from "lucide-react";
import type { UserResource } from "@/modules/users/types";
import { UserIdentityCell } from "./user-identity-cell";
import { UserChurchesCell } from "./user-churches-cell";
import { UserActiveCell } from "./user-active-cell";

interface UserColumnsOptions {
  t: (key: string) => string;
  onAssignChurches: (user: UserResource, churchIds: number[]) => void;
  onActiveChange: (user: UserResource, checked: boolean) => void;
}

export function getUserColumns({ t, onAssignChurches, onActiveChange }: UserColumnsOptions): ColumnDef<UserResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("users.columns.user"),
      cell: ({ row }) => <UserIdentityCell user={row.original} systemUserText={t("users.columns.system_user") || "System User"} />,
    },
    {
      accessorKey: "attributes.email",
      header: t("users.columns.contact"),
      cell: ({ row }) => (
        <div className="flex flex-col gap-1 text-xs">
          <div className="flex items-center gap-1.5 text-foreground">
            <Mail className="size-3.5 text-muted-foreground shrink-0" />
            <span className="truncate max-w-[200px]">{row.original.attributes.email}</span>
          </div>
          {row.original.attributes.phone && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Phone className="size-3.5 shrink-0" />
              <span className="font-mono text-[11px]">{row.original.attributes.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "attributes.roles",
      header: t("users.columns.roles"),
      cell: ({ row }) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {(row.original.attributes.roles ?? []).map((r, k) => (
            <Badge key={k} variant="outline" className="text-[11px] font-mono py-0 px-2 bg-muted/40 border-border flex items-center gap-1">
              <Shield className="size-3 text-primary shrink-0" />
              <span>{r.name}</span>
            </Badge>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "church",
      header: t("users.columns.assigned_churches"),
      cell: ({ row }) => (
        <UserChurchesCell
          user={row.original}
          onAssignChurches={onAssignChurches}
          allChurchesText={t("users.columns.all_churches")}
          assignChurchesText={t("users.columns.assign_churches")}
        />
      ),
    },
    {
      accessorKey: "attributes.is_system",
      header: t("users.columns.global"),
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={
            row.original.attributes.is_system
              ? "text-[10px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
              : "text-[10px] font-mono bg-muted/40 text-muted-foreground border-border"
          }
        >
          {row.original.attributes.is_system ? t("users.columns.yes") : t("users.columns.no")}
        </Badge>
      ),
    },
    {
      accessorKey: "attributes.is_active",
      header: t("users.columns.active"),
      cell: ({ row }) => (
        <UserActiveCell
          user={row.original}
          onActiveChange={onActiveChange}
          activeText={t("users.columns.active")}
          inactiveText={t("users.status.inactive")}
        />
      ),
    },
  ];
}
