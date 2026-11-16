"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SermonResource } from "../types";

export function createSermonColumns(t: (key: string) => string, locale: string): ColumnDef<SermonResource>[] {
  const dfLocale = locale === "es" ? es : enUS;
  return [
    {
      accessorKey: "attributes.title",
      header: t("sermons.columns.title"),
      cell: ({ row }) => {
        const a = row.original.attributes;
        return (
          <div className="flex flex-col max-w-[280px]">
            <span className="font-medium text-sm truncate">{a.title}</span>
            {a.scripture_reference && <span className="text-xs text-primary">{a.scripture_reference}</span>}
          </div>
        );
      },
    },
    { accessorKey: "attributes.speaker_name", header: t("sermons.columns.speaker") },
    {
      id: "series",
      header: t("sermons.columns.series"),
      cell: ({ row }) => <span className="text-sm">{row.original.attributes.series?.title ?? "—"}</span>,
    },
    {
      accessorKey: "attributes.preached_at",
      header: t("sermons.columns.date"),
      cell: ({ row }) => {
        try {
          return <span className="text-xs">{format(new Date(row.original.attributes.preached_at), "dd MMM yyyy", { locale: dfLocale })}</span>;
        } catch {
          return <span className="text-xs">{row.original.attributes.preached_at}</span>;
        }
      },
    },
    {
      accessorKey: "attributes.views_count",
      header: t("sermons.columns.views"),
      cell: ({ row }) => <span className="flex items-center gap-1 text-sm"><Eye className="h-3.5 w-3.5" />{row.original.attributes.views_count}</span>,
    },
    {
      accessorKey: "attributes.is_published",
      header: t("sermons.columns.status"),
      cell: ({ row }) => (
        <Badge variant={row.original.attributes.is_published ? "default" : "secondary"}>
          {row.original.attributes.is_published ? t("sermons.status.published") : t("sermons.status.draft")}
        </Badge>
      ),
    },
  ];
}
