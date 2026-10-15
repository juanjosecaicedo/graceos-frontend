"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import {
  PastorResource,
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastorStatus,
  PastoralRole,
} from "@/modules/pastors/types";
import type { TFunction } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";

const STATUS_VARIANTS: Record<
  PastorStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
};

const CONTRACT_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
};

export const getPastorColumns = (t: TFunction): ColumnDef<PastorResource>[] => {
  return [
    {
      id: "member",
      header: t("pastors.columns.pastor"),
      cell: ({ row }) => {
        const attrs = row.original.attributes;
        const member = attrs.member?.data;
        const fullName =
          member?.full_name ??
          `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim();
        const color = member?.color ?? "#94a3b8";
        const avatarUrl = (member as any)?.avatar;

        return (
          <div className="flex items-center gap-3">
            <UserAvatar
              name={fullName}
              avatar={avatarUrl}
              color={color}
              className="size-9 font-semibold text-xs shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-xs text-foreground truncate">
                {fullName || "—"}
              </span>
              <span className="text-[11px] text-muted-foreground truncate">
                {member?.email ?? "—"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: "pastoral_role",
      header: t("pastors.columns.role"),
      cell: ({ row }) => {
        const role = row.original.attributes.pastoral_role as PastoralRole;
        return (
          <Badge
            variant="outline"
            className="font-mono text-[11px] py-0.5 px-2 bg-primary/5 text-primary border-primary/20"
          >
            {PASTORAL_ROLE_LABELS[role] ?? role}
          </Badge>
        );
      },
    },
    {
      id: "church",
      header: t("pastors.columns.church"),
      cell: ({ row }) => {
        const church = row.original.attributes.church?.data;
        if (!church?.name)
          return (
            <span className="text-xs text-muted-foreground font-mono">—</span>
          );

        return (
          <div className="flex items-center gap-1.5 text-xs text-foreground font-medium truncate max-w-[180px]">
            <Building2 className="size-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{church.name}</span>
          </div>
        );
      },
    },
    {
      id: "status",
      header: t("pastors.columns.status"),
      cell: ({ row }) => {
        const status = row.original.attributes.status as PastorStatus;
        return (
          <Badge
            variant={STATUS_VARIANTS[status] ?? "outline"}
            className="font-mono text-xs"
          >
            {PASTOR_STATUS_LABELS[status] ?? status}
          </Badge>
        );
      },
    },
    {
      id: "active_contract",
      header: t("pastors.columns.contract"),
      cell: ({ row }) => {
        const contract = row.original.attributes.active_contract;
        if (!contract)
          return (
            <span className="text-xs text-muted-foreground font-mono">
              {t("pastors.columns.no_contract")}
            </span>
          );
        const contractStatus = contract.data.attributes.status;
        return (
          <Badge
            variant={CONTRACT_VARIANTS[contractStatus] ?? "outline"}
            className="text-[11px] font-mono"
          >
            {contractStatus === "active"
              ? t("pastors.columns.contract_active")
              : contractStatus === "expired"
                ? t("pastors.columns.contract_expired")
                : contractStatus}
          </Badge>
        );
      },
    },
    {
      id: "credential_expiry",
      header: t("pastors.columns.credential"),
      cell: ({ row }) => {
        const expiry = row.original.attributes.credential_expiry_date;
        if (!expiry)
          return (
            <span className="text-xs text-muted-foreground font-mono">—</span>
          );
        const date = new Date(expiry);
        const today = new Date();
        const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        const isExpired = date < today;
        const isSoon = date <= in30 && !isExpired;

        return (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            {isExpired ? (
              <ShieldAlert className="size-3.5 text-destructive shrink-0" />
            ) : isSoon ? (
              <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
            ) : (
              <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
            )}
            <span
              className={
                isExpired
                  ? "text-destructive font-semibold"
                  : isSoon
                    ? "text-amber-600 dark:text-amber-400 font-semibold"
                    : "text-muted-foreground"
              }
            >
              {date.toLocaleDateString("es-CO", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        );
      },
    },
  ];
};
