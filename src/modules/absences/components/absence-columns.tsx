"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import type { TFunction } from "@/context/i18n-context"
import { ABSENCE_STATUS_LABELS, ABSENCE_TYPE_LABELS, AbsenceResource, AbsenceStatus } from "../types"
import {
  AbsenceBeneficiaryCell,
  AbsenceCategoryBadge,
  AbsenceCertificateCell,
  AbsenceEntityLine,
  AbsencePeriodCell,
} from "./cells/absence-cells"
import { AbsenceRowActions } from "./cells/absence-row-actions"

const STATUS_VARIANTS: Record<AbsenceStatus, "default" | "secondary" | "destructive" | "outline"> = {
  requested: "secondary",
  approved: "default",
  rejected: "destructive",
  cancelled: "outline",
}

interface AbsenceColumnsOptions {
  t: TFunction
  onApprove?: (absence: AbsenceResource) => void
  onReject?: (absence: AbsenceResource) => void
  onDelete?: (absence: AbsenceResource) => void
  canApprove?: boolean
  canEdit?: boolean
  canDelete?: boolean
  selectedIds?: string[]
  onToggleSelect?: (id: string, checked: boolean) => void
}

export const getAbsenceColumns = ({
  t,
  canApprove = true,
  canEdit = true,
  canDelete = true,
  selectedIds,
  onToggleSelect,
  ...handlers
}: AbsenceColumnsOptions): ColumnDef<AbsenceResource>[] => [
  ...(onToggleSelect
    ? [{
        id: "select",
        header: "",
        cell: ({ row }) =>
          row.original.attributes.status === "requested" ? (
            <Checkbox
              aria-label={t("absences.batch.select_row")}
              checked={selectedIds?.includes(String(row.original.id)) ?? false}
              onCheckedChange={(v) => onToggleSelect(String(row.original.id), v === true)}
              onClick={(e) => e.stopPropagation()}
            />
          ) : null,
      } as ColumnDef<AbsenceResource>]
    : []),
  { id: "beneficiary", header: t("absences.columns.beneficiary"), cell: ({ row }) => <AbsenceBeneficiaryCell absence={row.original} t={t} /> },
  { id: "category", header: t("absences.columns.category"), cell: ({ row }) => <AbsenceCategoryBadge category={row.original.attributes.category} t={t} /> },
  {
    id: "type",
    header: t("absences.columns.type"),
    cell: ({ row }) => {
      const { type, entity_name, reason } = row.original.attributes
      return (
        <div className="flex flex-col gap-0.5 max-w-[200px]">
          <span className="font-medium text-xs text-foreground truncate">{t(ABSENCE_TYPE_LABELS[type] ?? type)}</span>
          <AbsenceEntityLine entity={entity_name} reason={reason} />
        </div>
      )
    },
  },
  { id: "period", header: t("absences.columns.period"), cell: ({ row }) => <AbsencePeriodCell absence={row.original} t={t} /> },
  {
    id: "status",
    header: t("absences.columns.status"),
    cell: ({ row }) => {
      const { status, rejection_reason } = row.original.attributes
      return (
        <div className="flex flex-col gap-1 items-start">
          <Badge variant={STATUS_VARIANTS[status] ?? "outline"} className="text-xs font-mono">{t(ABSENCE_STATUS_LABELS[status] ?? status)}</Badge>
          {status === "rejected" && rejection_reason && (
            <span className="text-[10px] text-destructive truncate max-w-[160px]" title={rejection_reason}>{rejection_reason}</span>
          )}
        </div>
      )
    },
  },
  { id: "certificate", header: t("absences.columns.certificate"), cell: ({ row }) => <AbsenceCertificateCell absence={row.original} t={t} /> },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <AbsenceRowActions absence={row.original} t={t} canApprove={canApprove} canEdit={canEdit} canDelete={canDelete} {...handlers} />
    ),
  },
]
