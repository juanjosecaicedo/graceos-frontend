"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorshipPlanResource } from "../../types";
import { formatWorshipDateTime } from "../../utils/date";
import { PlanStatusBadge } from "../shared/worship-status-badge";

interface PlanColumnsOptions {
  t: (key: string) => string;
  locale: string;
}

export function getPlanColumns({
  t,
  locale,
}: PlanColumnsOptions): ColumnDef<WorshipPlanResource>[] {
  return [
    {
      accessorKey: "title",
      header: t("worship.plans.columns.title"),
      cell: ({ row }) => (
        <Link
          href={`/${locale}/worship/plans/${row.original.id}`}
          className="font-medium hover:underline"
        >
          {row.original.attributes.title}
        </Link>
      ),
    },
    {
      accessorKey: "starts_at",
      header: t("worship.plans.columns.date"),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatWorshipDateTime(row.original.attributes.starts_at, locale)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: t("worship.plans.columns.status"),
      cell: ({ row }) => <PlanStatusBadge status={row.original.attributes.status} />,
    },
    {
      accessorKey: "assignments_count",
      header: t("worship.plans.columns.team"),
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-3.5" />
          {row.original.attributes.assignments_count ?? 0}
        </span>
      ),
    },
    {
      id: "view",
      header: "",
      cell: ({ row }) => (
        <Button asChild variant="ghost" size="sm">
          <Link href={`/${locale}/worship/plans/${row.original.id}`}>
            <Eye className="mr-1.5 size-4" />
            {t("worship.plans.actions.open")}
          </Link>
        </Button>
      ),
    },
  ];
}
