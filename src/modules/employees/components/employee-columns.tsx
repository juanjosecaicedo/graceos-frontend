"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Building2, Calendar, DollarSign } from "lucide-react"
import {
  EmployeeResource,
  EMPLOYEE_STATUS_LABELS,
  EmployeeStatus,
} from "@/modules/employees/types"
import type { TFunction } from "@/context/i18n-context"
import UserAvatar from "@/components/user-avatar"

const STATUS_VARIANTS: Record<
  EmployeeStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  inactive: "secondary",
  terminated: "destructive",
  on_leave: "outline",
}

const CONTRACT_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

export const getEmployeeColumns = (t: TFunction): ColumnDef<EmployeeResource>[] => {
  return [
    {
      id: "member",
      header: t("employees.columns.employee"),
      cell: ({ row }) => {
        const attrs = row.original.attributes
        const member = attrs.member?.data
        const fullName =
          member?.full_name ??
          `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
        const color = member?.color ?? "#94a3b8"
        const avatarUrl = (member as unknown as { avatar?: string })?.avatar

        return (
          <div className="flex items-center gap-3">
            <UserAvatar
              name={fullName}
              avatar={avatarUrl}
              color={color}
              className="size-9 font-semibold text-xs shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-xs text-foreground truncate">
                {fullName || "—"}
              </span>
              <span className="text-[11px] text-muted-foreground truncate">
                {member?.email ?? "—"}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      id: "employee_code",
      header: t("employees.columns.code"),
      cell: ({ row }) => {
        const code = row.original.attributes.employee_code
        if (!code) {
          return <span className="text-xs text-muted-foreground font-mono">—</span>
        }
        return (
          <Badge
            variant="outline"
            className="font-mono text-[11px] py-0.5 px-2 bg-muted/40 text-foreground border-border/80"
          >
            {code}
          </Badge>
        )
      },
    },
    {
      id: "position",
      header: t("employees.columns.position"),
      cell: ({ row }) => {
        const { position, department } = row.original.attributes
        return (
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-medium text-xs text-foreground truncate">
              {position}
            </span>
            {department && (
              <span className="text-[11px] text-muted-foreground truncate">
                {department}
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: "church",
      header: t("employees.columns.church"),
      cell: ({ row }) => {
        const church = row.original.attributes.church?.data
        if (!church?.name) {
          return <span className="text-xs text-muted-foreground font-mono">—</span>
        }

        return (
          <div className="flex items-center gap-1.5 text-xs text-foreground font-medium truncate max-w-[180px]">
            <Building2 className="size-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{church.name}</span>
          </div>
        )
      },
    },
    {
      id: "status",
      header: t("employees.columns.status"),
      cell: ({ row }) => {
        const status = row.original.attributes.status as EmployeeStatus
        return (
          <Badge
            variant={STATUS_VARIANTS[status] ?? "outline"}
            className="font-mono text-xs"
          >
            {t(EMPLOYEE_STATUS_LABELS[status] ?? status)}
          </Badge>
        )
      },
    },
    {
      id: "active_contract",
      header: t("employees.columns.contract"),
      cell: ({ row }) => {
        const contract = row.original.attributes.active_contract
        if (!contract) {
          return (
            <span className="text-xs text-muted-foreground font-mono">
              {t("employees.columns.no_contract")}
            </span>
          )
        }
        const contractStatus = contract.data.attributes.status
        const salary = contract.data.attributes.salary
        const currency = contract.data.attributes.salary_currency || "COP"

        return (
          <div className="flex flex-col gap-1 items-start">
            <Badge
              variant={CONTRACT_VARIANTS[contractStatus] ?? "outline"}
              className="text-[11px] font-mono"
            >
              {t(`contracts.statuses.${contractStatus}`)}
            </Badge>
            {salary && (
              <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-0.5">
                <DollarSign className="size-3 text-emerald-500" />
                {Number(salary).toLocaleString("es-CO")} {currency}
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: "hire_date",
      header: t("employees.columns.hire_date"),
      cell: ({ row }) => {
        const hireDate = row.original.attributes.hire_date
        if (!hireDate) {
          return <span className="text-xs text-muted-foreground font-mono">—</span>
        }
        return (
          <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
            <Calendar className="size-3.5 shrink-0" />
            <span>
              {new Date(hireDate).toLocaleDateString("es-CO", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        )
      },
    },
  ]
}
