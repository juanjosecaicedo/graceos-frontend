"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Palmtree,
  Stethoscope,
  Clock,
  FileText,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  Calendar,
  Building2,
  Briefcase,
  UserCheck,
} from "lucide-react"
import {
  AbsenceResource,
  AbsenceCategory,
  AbsenceStatus,
  ABSENCE_CATEGORY_LABELS,
  ABSENCE_TYPE_LABELS,
  ABSENCE_STATUS_LABELS,
} from "../types"
import type { TFunction } from "@/context/i18n-context"
import UserAvatar from "@/components/user-avatar"
import Link from "next/link"

const STATUS_VARIANTS: Record<
  AbsenceStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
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
}

export const getAbsenceColumns = ({
  t,
  onApprove,
  onReject,
  onDelete,
  canApprove = true,
  canEdit = true,
  canDelete = true,
}: AbsenceColumnsOptions): ColumnDef<AbsenceResource>[] => {
  return [
    {
      id: "beneficiary",
      header: t("absences.columns.beneficiary"),
      cell: ({ row }) => {
        const item = row.original
        const attrs = item.attributes
        const itemWithRel = item as unknown as {
          relationships?: {
            absentable?: {
              data?: {
                attributes?: {
                  member?: {
                    data?: {
                      attributes?: {
                        full_name?: string
                        first_name?: string
                        last_name?: string
                        color?: string
                      }
                    }
                  }
                  position?: string
                  pastoral_role?: string
                }
              }
            }
          }
        }
        const attrsWithPerson = attrs as unknown as { person_name?: string }
        const relAbsentable = itemWithRel.relationships?.absentable?.data
        const relMember = relAbsentable?.attributes?.member?.data?.attributes
        const fullName =
          attrsWithPerson.person_name ||
          attrs.absentable?.data?.member?.data?.full_name ||
          (attrs.absentable?.data?.member?.data
            ? `${attrs.absentable.data.member.data.first_name ?? ""} ${attrs.absentable.data.member.data.last_name ?? ""}`.trim()
            : null) ||
          relMember?.full_name ||
          (relMember ? `${relMember.first_name ?? ""} ${relMember.last_name ?? ""}`.trim() : null) ||
          `ID #${attrs.absentable_id}`
        const color = relMember?.color ?? "#6366f1"
        const isEmployee = attrs.absentable_type.toLowerCase().includes("employee")
        const roleOrPos =
          relAbsentable?.attributes?.position ||
          relAbsentable?.attributes?.pastoral_role ||
          (isEmployee ? t("absences.employee") : t("absences.pastor"))

        return (
          <div className="flex items-center gap-3">
            <UserAvatar
              name={fullName}
              color={color}
              className="size-9 font-semibold text-xs shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-xs text-foreground truncate">
                {fullName}
              </span>
              <span className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                {isEmployee ? (
                  <Briefcase className="size-3 text-muted-foreground" />
                ) : (
                  <UserCheck className="size-3 text-muted-foreground" />
                )}
                {roleOrPos}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      id: "category",
      header: t("absences.columns.category"),
      cell: ({ row }) => {
        const category = row.original.attributes.category
        const icons: Record<AbsenceCategory, React.ElementType> = {
          vacation: Palmtree,
          illness: Stethoscope,
          other: Clock,
        }
        const colors: Record<AbsenceCategory, string> = {
          vacation: "bg-amber-500/10 text-amber-600 border-amber-500/20",
          illness: "bg-rose-500/10 text-rose-600 border-rose-500/20",
          other: "bg-blue-500/10 text-blue-600 border-blue-500/20",
        }
        const Icon = icons[category] ?? Clock

        return (
          <Badge
            variant="outline"
            className={`font-medium text-xs py-0.5 px-2 gap-1.5 ${colors[category]}`}
          >
            <Icon className="size-3" />
            {t(ABSENCE_CATEGORY_LABELS[category] ?? category)}
          </Badge>
        )
      },
    },
    {
      id: "type",
      header: t("absences.columns.type"),
      cell: ({ row }) => {
        const { type, entity_name, reason } = row.original.attributes
        return (
          <div className="flex flex-col gap-0.5 max-w-[200px]">
            <span className="font-medium text-xs text-foreground truncate">
              {t(ABSENCE_TYPE_LABELS[type] ?? type)}
            </span>
            {entity_name ? (
              <span className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                <Building2 className="size-3 shrink-0" />
                {entity_name}
              </span>
            ) : reason ? (
              <span className="text-[11px] text-muted-foreground truncate">
                {reason}
              </span>
            ) : null}
          </div>
        )
      },
    },
    {
      id: "period",
      header: t("absences.columns.period"),
      cell: ({ row }) => {
        const { start_date, end_date, days_count, is_paid } = row.original.attributes
        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-foreground font-mono">
              <Calendar className="size-3.5 text-muted-foreground shrink-0" />
              <span>{start_date}</span>
              <span className="text-muted-foreground">→</span>
              <span>{end_date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono">
                {days_count} {t("absences.days")}
              </Badge>
              {!is_paid && (
                <Badge variant="destructive" className="text-[10px] py-0 px-1.5">
                  {t("absences.unpaid")}
                </Badge>
              )}
            </div>
          </div>
        )
      },
    },
    {
      id: "status",
      header: t("absences.columns.status"),
      cell: ({ row }) => {
        const { status, rejection_reason } = row.original.attributes
        return (
          <div className="flex flex-col gap-1 items-start">
            <Badge
              variant={STATUS_VARIANTS[status] ?? "outline"}
              className="text-xs font-mono"
            >
              {t(ABSENCE_STATUS_LABELS[status] ?? status)}
            </Badge>
            {status === "rejected" && rejection_reason && (
              <span className="text-[10px] text-destructive truncate max-w-[160px]" title={rejection_reason}>
                {rejection_reason}
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: "certificate",
      header: t("absences.columns.certificate"),
      cell: ({ row }) => {
        const { certificate_url, certificate_name } = row.original.attributes
        if (!certificate_url) {
          return <span className="text-xs text-muted-foreground font-mono">—</span>
        }

        return (
          <a
            href={certificate_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
            title={certificate_name || t("absences.view_certificate")}
          >
            <FileText className="size-3.5" />
            <span className="truncate max-w-[110px]">
              {certificate_name || t("absences.view_certificate")}
            </span>
          </a>
        )
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const absence = row.original
        const { status } = absence.attributes

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel className="text-xs">
                {t("common.actions")}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {status === "requested" && canApprove && (
                <>
                  <DropdownMenuItem
                    onClick={() => onApprove?.(absence)}
                    className="text-emerald-600 focus:text-emerald-700 font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="mr-2 size-4 text-emerald-600" />
                    {t("absences.actions.approve")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onReject?.(absence)}
                    className="text-destructive focus:text-destructive font-medium cursor-pointer"
                  >
                    <XCircle className="mr-2 size-4 text-destructive" />
                    {t("absences.actions.reject")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}

              {canEdit && (
                <DropdownMenuItem asChild>
                  <Link href={`/absences/${absence.id}/edit`} className="cursor-pointer">
                    <Eye className="mr-2 size-4" />
                    {t("common.edit")}
                  </Link>
                </DropdownMenuItem>
              )}

              {canDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete?.(absence)}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <Trash2 className="mr-2 size-4" />
                  {t("common.delete")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
