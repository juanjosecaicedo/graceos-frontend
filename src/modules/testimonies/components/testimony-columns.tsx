"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TestimonyResource } from "../types";

const STATUS_CLASS: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  rejected: "bg-destructive/10 text-destructive border-destructive/30",
};

export function createTestimonyColumns(t: (key: string) => string): ColumnDef<TestimonyResource>[] {
  return [
    {
      accessorKey: "attributes.title",
      header: t("testimonies.columns.testimony"),
      cell: ({ row }) => (
        <div className="flex flex-col max-w-[320px]">
          <span className="font-medium text-sm truncate">{row.original.attributes.title}</span>
          <span className="text-xs text-muted-foreground line-clamp-2">{row.original.attributes.content}</span>
        </div>
      ),
    },
    {
      id: "author",
      header: t("testimonies.columns.author"),
      cell: ({ row }) => {
        const { member, is_anonymous } = row.original.attributes;
        return (
          <div className="flex flex-col">
            <span className="text-sm">{member?.full_name ?? "—"}</span>
            {is_anonymous && <Badge variant="secondary" className="mt-1 w-fit text-[10px] px-1.5 py-0">{t("testimonies.columns.anonymous_on_wall")}</Badge>}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.category",
      header: t("testimonies.columns.category"),
      cell: ({ row }) => <Badge variant="outline">{t(`testimonies.categories.${row.original.attributes.category}`)}</Badge>,
    },
    {
      accessorKey: "attributes.status",
      header: t("testimonies.columns.status"),
      cell: ({ row }) => (
        <Badge variant="outline" className={STATUS_CLASS[row.original.attributes.status]}>
          {t(`testimonies.status.${row.original.attributes.status}`)}
        </Badge>
      ),
    },
    {
      accessorKey: "attributes.encouragements_count",
      header: t("testimonies.columns.encouragements"),
      cell: ({ row }) => <span className="flex items-center gap-1 text-sm"><Heart className="h-3.5 w-3.5 text-rose-500" />{row.original.attributes.encouragements_count}</span>,
    },
  ];
}
