"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Eye, ShieldAlert, ShieldCheck } from "lucide-react";
import { dateToString } from "@/lib/time-utils";
import UserAvatar from "@/components/user-avatar";
import type { AuditLogResource } from "../types";

export function getActionBadge(action: string, t: (key: string) => string) {
  switch (action.toUpperCase()) {
    case "CREATED":
    case "CREATE":
      return (
        <Badge
          variant="default"
          className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
        >
          {t("audit_logs.badge.created") || "CREÓ"}
        </Badge>
      );
    case "UPDATED":
    case "UPDATE":
    case "EDIT":
      return (
        <Badge
          variant="secondary"
          className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30 hover:bg-blue-500/25"
        >
          {t("audit_logs.badge.updated") || "ACTUALIZÓ"}
        </Badge>
      );
    case "DELETED":
    case "DELETE":
    case "DESTROY":
      return (
        <Badge
          variant="destructive"
          className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/25"
        >
          {t("audit_logs.badge.deleted") || "ELIMINÓ"}
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="font-mono text-xs">
          {action}
        </Badge>
      );
  }
}

export function getAuditLogColumns(
  t: (key: string) => string,
): ColumnDef<AuditLogResource>[] {
  return [
    {
      accessorKey: "attributes.action",
      header: t("audit_logs.columns.action") || "Acción",
      cell: ({ row }) => {
        const action = row.original.attributes.action;
        return getActionBadge(action, t);
      },
    },
    {
      accessorKey: "attributes.entity",
      header: t("audit_logs.columns.entity") || "Entidad",
      cell: ({ row }) => {
        const { label, entity_id } = row.original.attributes;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground text-sm">{label}</span>
            {entity_id ? (
              <span className="text-[11px] font-mono text-muted-foreground">
                ID: #{entity_id}
              </span>
            ) : (
              <span className="text-[11px] text-muted-foreground">—</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.user",
      header: t("audit_logs.columns.user") || "Usuario",
      cell: ({ row }) => {
        const { user, user_id } = row.original.attributes;
        const attrs = user?.data?.attributes;
        const userLabel = t("audit_logs.user_label") || "Usuario";
        const systemLabel = t("audit_logs.system_label") || "Sistema";
        const name =
          attrs?.name || (user_id ? `${userLabel} #${user_id}` : systemLabel);
        const email = attrs?.email || "";

        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <UserAvatar
              name={name}
              avatar={attrs?.avatar ?? undefined}
              className="size-8 text-xs shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-medium text-sm text-foreground truncate">
                {name}
              </span>
              {email && (
                <span className="text-xs text-muted-foreground truncate">
                  {email}
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.success",
      header: t("audit_logs.columns.result") || "Resultado",
      cell: ({ row }) => {
        const isSuccess = row.original.attributes.success;
        return isSuccess ? (
          <Badge
            variant="outline"
            className="gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs font-normal"
          >
            <ShieldCheck className="size-3 text-emerald-500" />
            <span>{t("audit_logs.status.success") || "Éxito"}</span>
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="gap-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 text-xs font-normal"
          >
            <ShieldAlert className="size-3 text-rose-500" />
            <span>{t("audit_logs.status.failure") || "Fallo"}</span>
          </Badge>
        );
      },
    },
    {
      accessorKey: "attributes.created_at",
      header: t("audit_logs.columns.date") || "Fecha",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-foreground">
              {dateToString(updated_at || created_at)}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {created_at}
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const logId = row.original.id;
        return (
          <div className="flex items-center justify-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/audit-logs/${logId}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Eye className="size-4" />
                    <span className="sr-only">
                      {t("audit_logs.actions.view_detail") || "Ver detalle"}
                    </span>
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                {t("audit_logs.actions.view_detail") || "Ver detalle"}
              </TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
  ];
}
