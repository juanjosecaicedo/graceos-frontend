"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Calendar } from "lucide-react";
import { VolunteerOpportunityResource } from "@/modules/volunteer-opportunities/types";
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge";
import { formatDateTime } from "@/lib/utils";
import type { TFunction } from "@/context/i18n-context";
import {
  VolunteerOpportunityTitleCell,
  VolunteerOpportunityProgressCell,
} from "./volunteer-opportunity-column-cells";

export const getVolunteerOpportunityColumns = (
  t: TFunction
): ColumnDef<VolunteerOpportunityResource>[] => [
  {
    id: "title",
    header: t("volunteering.opportunities.columns.title"),
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => <VolunteerOpportunityTitleCell attributes={row.original.attributes} />,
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
    cell: ({ row }) => (
      <VolunteerOpportunityProgressCell attributes={row.original.attributes} t={t} />
    ),
  },
  {
    id: "status",
    header: t("volunteering.opportunities.columns.status"),
    accessorFn: (row) => row.attributes.status,
    cell: ({ row }) => {
      const { status, status_label } = row.original.attributes;
      return <VolunteerOpportunityStatusBadge status={status} label={status_label} />;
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
