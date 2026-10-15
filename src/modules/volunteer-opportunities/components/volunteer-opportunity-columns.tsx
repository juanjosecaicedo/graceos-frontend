"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Progress } from "@/components/ui/progress";
import { Users, Calendar, Clock } from "lucide-react";
import { VolunteerOpportunityResource } from "@/modules/volunteer-opportunities/types";
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge";
import { formatDateTime, cn } from "@/lib/utils";
import type { TFunction } from "@/context/i18n-context";

export const getVolunteerOpportunityColumns = (
  t: TFunction,
): ColumnDef<VolunteerOpportunityResource>[] => [
  {
    id: "title",
    header: t("volunteering.opportunities.columns.title"),
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => (
      <div className="min-w-0 flex flex-col gap-0.5">
        <p className="font-medium text-foreground truncate">
          {row.original.attributes.title}
        </p>
        {row.original.attributes.time_commitment && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3 shrink-0" />
            <span className="truncate">
              {row.original.attributes.time_commitment}
            </span>
          </div>
        )}
      </div>
    ),
  },
  {
    id: "dates",
    header: t("volunteering.opportunities.columns.dates"),
    accessorFn: (row) => row.attributes.start_date,
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Calendar className="size-3.5 shrink-0 text-muted-foreground/80" />
        <span>
          {formatDateTime(row.original.attributes.start_date, "dd MMM yyyy")} –{" "}
          {formatDateTime(row.original.attributes.end_date, "dd MMM yyyy")}
        </span>
      </div>
    ),
  },
  {
    id: "volunteers",
    header: t("volunteering.opportunities.columns.volunteers"),
    accessorFn: (row) => row.attributes.enrolled_count,
    cell: ({ row }) => {
      const { enrolled_count, volunteers_needed, is_full } =
        row.original.attributes;
      const percentage =
        volunteers_needed > 0
          ? Math.min(
              100,
              Math.round((enrolled_count / volunteers_needed) * 100),
            )
          : 0;

      return (
        <div className="w-full min-w-[140px] max-w-[180px] flex flex-col gap-1.5 py-0.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Users className="size-3.5 text-muted-foreground shrink-0" />
              <span>
                {enrolled_count} / {volunteers_needed}
              </span>
            </div>
            <span
              className={cn(
                "font-semibold text-[11px]",
                is_full
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground",
              )}
            >
              {is_full
                ? t("volunteering.opportunities.columns.full")
                : `${percentage}%`}
            </span>
          </div>
          <Progress
            value={percentage}
            className="h-1.5 bg-muted/60"
            indicatorClassName={cn(
              is_full
                ? "bg-emerald-500 dark:bg-emerald-400"
                : percentage >= 80
                  ? "bg-amber-500 dark:bg-amber-400"
                  : "bg-primary",
            )}
          />
        </div>
      );
    },
  },
  {
    id: "status",
    header: t("volunteering.opportunities.columns.status"),
    accessorFn: (row) => row.attributes.status,
    cell: ({ row }) => {
      const { status, status_label } = row.original.attributes;
      return (
        <VolunteerOpportunityStatusBadge status={status} label={status_label} />
      );
    },
  },
  {
    id: "created_at",
    header: t("volunteering.opportunities.columns.created_at"),
    accessorFn: (row) => row.attributes.created_at,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatDateTime(row.original.attributes.created_at, "dd MMM yyyy")}
      </span>
    ),
  },
];
