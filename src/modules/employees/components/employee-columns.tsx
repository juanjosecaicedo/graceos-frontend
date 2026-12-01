"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Building2, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { TFunction } from "@/context/i18n-context"
import { EMPLOYEE_STATUS_LABELS, EmployeeResource, EmployeeStatus } from "@/modules/employees/types"
import { EmployeeContractCell, EmployeeMemberCell } from "./cells/employee-cells"

const STATUS_VARIANTS: Record<EmployeeStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  terminated: "destructive",
  on_leave: "outline",
}

export const getEmployeeColumns = (t: TFunction, locale?: string): ColumnDef<EmployeeResource>[] => {
  const dateLocale = locale === "en" ? "en-US" : "es-CO"
  return [
    { id: "member", header: t("employees.columns.employee"), cell: ({ row }) => <EmployeeMemberCell employee={row.original} /> },
    {
      id: "employee_code",
      header: t("employees.columns.code"),
      cell: ({ row }) => {
        const code = row.original.attributes.employee_code
        return code ? <Badge variant="outline" className="font-mono text-[11px] py-0.5 px-2 bg-muted/40 text-foreground border-border/80">{code}</Badge> : <span className="text-xs text-muted-foreground font-mono">—</span>
      },
    },
    {
      id: "position",
      header: t("employees.columns.position"),
      cell: ({ row }) => {
        const { position, department } = row.original.attributes
        return (
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-medium text-xs text-foreground truncate">{position}</span>
            {department && <span className="text-[11px] text-muted-foreground truncate">{department}</span>}
          </div>
        )
      },
    },
    {
      id: "church",
      header: t("employees.columns.church"),
      cell: ({ row }) => {
        const church = row.original.attributes.church?.data
        if (!church?.name) return <span className="text-xs text-muted-foreground font-mono">—</span>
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
        return <Badge variant={STATUS_VARIANTS[status] ?? "outline"} className="font-mono text-xs">{t(EMPLOYEE_STATUS_LABELS[status] ?? status)}</Badge>
      },
    },
    { id: "active_contract", header: t("employees.columns.contract"), cell: ({ row }) => <EmployeeContractCell employee={row.original} t={t} locale={locale} /> },
    {
      id: "hire_date",
      header: t("employees.columns.hire_date"),
      cell: ({ row }) => {
        const hireDate = row.original.attributes.hire_date
        if (!hireDate) return <span className="text-xs text-muted-foreground font-mono">—</span>
        return (
          <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
            <Calendar className="size-3.5 shrink-0" />
            <span>{new Date(hireDate).toLocaleDateString(dateLocale, { year: "numeric", month: "short", day: "numeric" })}</span>
          </div>
        )
      },
    },
  ]
}
