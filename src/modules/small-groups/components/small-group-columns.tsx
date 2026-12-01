"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SmallGroupResource } from "../types";

type TFn = (key: string) => string;

export function createSmallGroupColumns(t: TFn): ColumnDef<SmallGroupResource>[] {
  return [
    {
      accessorKey: "attributes.name",
      header: t("small_groups.columns.name"),
      cell: ({ row }) => {
        const { name, description } = row.original.attributes;
        return (
          <div className="flex flex-col max-w-[260px]">
            <span className="font-medium text-sm truncate">{name}</span>
            {description && (
              <span className="text-xs text-muted-foreground line-clamp-1">
                {description}
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.category",
      header: t("small_groups.columns.category"),
      cell: ({ row }) => {
        const cat = row.original.attributes.category || "general";
        return <Badge variant="outline">{t(`small_groups.categories.${cat}`)}</Badge>;
      },
    },
    {
      id: "schedule",
      header: t("small_groups.columns.schedule"),
      cell: ({ row }) => {
        const { meeting_day, meeting_time } = row.original.attributes;
        if (!meeting_day && !meeting_time) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <span className="text-sm">
            {meeting_day ? t(`small_groups.days.${meeting_day}`) : ""}{" "}
            {meeting_time ? `· ${meeting_time}` : ""}
          </span>
        );
      },
    },
    {
      id: "leader",
      header: t("small_groups.columns.leader"),
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.attributes.leader_member?.full_name ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "attributes.members_count",
      header: t("small_groups.columns.members"),
      cell: ({ row }) => {
        const { members_count, capacity } = row.original.attributes;
        return (
          <div className="flex items-center gap-1 text-sm">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{capacity ? `${members_count}/${capacity}` : members_count}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.status",
      header: t("small_groups.columns.status"),
      cell: ({ row }) => {
        const st = row.original.attributes.status;
        return (
          <Badge variant={st === "active" ? "default" : "secondary"}>
            {t(`small_groups.status.${st}`)}
          </Badge>
        );
      },
    },
  ];
}
