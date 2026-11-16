"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { PastoralVisitResource } from "../types";

const STATUS_CLASS: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  scheduled: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  cancelled: "bg-muted text-muted-foreground border-border",
};

export function createPastoralVisitColumns(t: (key: string) => string, locale: string): ColumnDef<PastoralVisitResource>[] {
  const dfLocale = locale === "es" ? es : enUS;
  const fmt = (v: string | null) => {
    if (!v) return "—";
    try { return format(new Date(v), "dd MMM yyyy, HH:mm", { locale: dfLocale }); } catch { return v; }
  };
  return [
    {
      id: "member",
      header: t("pastoral_visits.columns.member"),
      cell: ({ row }) => {
        const m = row.original.attributes.member;
        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium">{m?.full_name ?? `#${row.original.attributes.member_id}`}</span>
            {m?.phone && <span className="text-xs text-muted-foreground">{m.phone}</span>}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.visit_type",
      header: t("pastoral_visits.columns.visit_type"),
      cell: ({ row }) => <Badge variant="outline">{t(`pastoral_visits.types.${row.original.attributes.visit_type}`)}</Badge>,
    },
    {
      accessorKey: "attributes.reason",
      header: t("pastoral_visits.columns.reason"),
      cell: ({ row }) => <span className="text-sm">{t(`pastoral_visits.reasons.${row.original.attributes.reason}`)}</span>,
    },
    {
      id: "assigned",
      header: t("pastoral_visits.columns.assigned"),
      cell: ({ row }) => <span className="text-sm">{row.original.attributes.assigned_member?.full_name ?? "—"}</span>,
    },
    {
      accessorKey: "attributes.scheduled_at",
      header: t("pastoral_visits.columns.scheduled_at"),
      cell: ({ row }) => <span className="text-xs">{fmt(row.original.attributes.scheduled_at)}</span>,
    },
    {
      accessorKey: "attributes.status",
      header: t("pastoral_visits.columns.status"),
      cell: ({ row }) => (
        <Badge variant="outline" className={STATUS_CLASS[row.original.attributes.status]}>
          {t(`pastoral_visits.status.${row.original.attributes.status}`)}
        </Badge>
      ),
    },
  ];
}
