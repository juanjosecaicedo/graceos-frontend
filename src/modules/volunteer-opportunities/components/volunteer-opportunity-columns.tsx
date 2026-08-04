"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Users } from "lucide-react"
import { VolunteerOpportunityResource } from "@/modules/volunteer-opportunities/types"
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge"
import { formatDateTime } from "@/lib/utils"
import type { TFunction } from "@/context/i18n-context"

export const getVolunteerOpportunityColumns = (t: TFunction): ColumnDef<VolunteerOpportunityResource>[] => [
  {
    id: "title",
    header: t("volunteering.opportunities.columns.title"),
    accessorFn: (row) => row.attributes.title,
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="font-medium truncate">{row.original.attributes.title}</p>
        {row.original.attributes.time_commitment && (
          <p className="text-xs text-muted-foreground truncate">{row.original.attributes.time_commitment}</p>
        )}
      </div>
    ),
  },
  {
    id: "dates",
    header: t("volunteering.opportunities.columns.dates"),
    accessorFn: (row) => row.attributes.start_date,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatDateTime(row.original.attributes.start_date, 'dd MMM yyyy')} – {formatDateTime(row.original.attributes.end_date, 'dd MMM yyyy')}
      </span>
    ),
  },
  {
    id: "volunteers",
    header: t("volunteering.opportunities.columns.volunteers"),
    accessorFn: (row) => row.attributes.enrolled_count,
    cell: ({ row }) => {
      const { enrolled_count, volunteers_needed, is_full } = row.original.attributes
      return (
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <span className={is_full ? "font-medium" : ""}>
            {enrolled_count}/{volunteers_needed}
          </span>
          {is_full && (
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {t("volunteering.opportunities.columns.full")}
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    id: "status",
    header: t("volunteering.opportunities.columns.status"),
    accessorFn: (row) => row.attributes.status,
    cell: ({ row }) => {
      const { status, status_label } = row.original.attributes
      return <VolunteerOpportunityStatusBadge status={status} label={status_label} />
    },
  },
  {
    id: "created_at",
    header: t("volunteering.opportunities.columns.created_at"),
    accessorFn: (row) => row.attributes.created_at,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{formatDateTime(row.original.attributes.created_at, 'dd MMM yyyy')}</span>
    ),
  },
]
