"use client";

import { ColumnDef } from "@tanstack/react-table";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ReadingPlanResource } from "../types";

type TFn = (key: string) => string;

export function createReadingPlanColumns(t: TFn): ColumnDef<ReadingPlanResource>[] {
  return [
    {
      accessorKey: "attributes.title",
      header: t("reading_plans.columns.title"),
      cell: ({ row }) => {
        const { title, description, is_global } = row.original.attributes;
        return (
          <div className="flex flex-col max-w-[280px]">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-sm truncate">{title}</span>
              {is_global && <Badge variant="outline" className="text-[10px]">{t("reading_plans.columns.global")}</Badge>}
            </div>
            {description && <span className="text-xs text-muted-foreground line-clamp-1">{description}</span>}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.category",
      header: t("reading_plans.columns.category"),
      cell: ({ row }) => (
        <Badge variant="outline">{t(`reading_plans.categories.${row.original.attributes.category}`)}</Badge>
      ),
    },
    {
      accessorKey: "attributes.duration_days",
      header: t("reading_plans.columns.duration"),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm">
          <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{row.original.attributes.duration_days} {t("reading_plans.columns.days_unit")}</span>
        </div>
      ),
    },
    {
      accessorKey: "attributes.is_published",
      header: t("reading_plans.columns.status"),
      cell: ({ row }) => {
        const published = row.original.attributes.is_published;
        return (
          <Badge variant={published ? "default" : "secondary"}>
            {published ? t("reading_plans.status.published") : t("reading_plans.status.draft")}
          </Badge>
        );
      },
    },
  ];
}
