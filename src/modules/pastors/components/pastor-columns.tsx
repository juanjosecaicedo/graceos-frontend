"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  PastorResource,
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastorStatus,
  PastoralRole,
} from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"

const STATUS_VARIANTS: Record<PastorStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
}

const CONTRACT_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

export const getPastorColumns = (): ColumnDef<PastorResource>[] => {
  const { t } = useTranslation()

  return [
    {
      id: "member",
      header: t("pastors.columns.pastor"),
      cell: ({ row }) => {
        const attrs = row.original.attributes
        const member = attrs.member?.data
        const fullName = member?.full_name ?? `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
        const initials = fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
        const color = member?.color ?? "#94a3b8"
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback style={{ backgroundColor: color }} className="text-white text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{fullName || "—"}</p>
              <p className="text-xs text-muted-foreground truncate">{member?.email ?? "—"}</p>
            </div>
          </div>
        )
      },
    },
    {
      id: "pastoral_role",
      header: t("pastors.columns.role"),
      cell: ({ row }) => {
        const role = row.original.attributes.pastoral_role as PastoralRole
        return <span className="text-sm">{PASTORAL_ROLE_LABELS[role] ?? role}</span>
      },
    },
    {
      id: "church",
      header: t("pastors.columns.church"),
      cell: ({ row }) => {
        const church = row.original.attributes.church?.data
        return <span className="text-sm text-muted-foreground">{church?.name ?? "—"}</span>
      },
    },
    {
      id: "status",
      header: t("pastors.columns.status"),
      cell: ({ row }) => {
        const status = row.original.attributes.status as PastorStatus
        return (
          <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>
            {PASTOR_STATUS_LABELS[status] ?? status}
          </Badge>
        )
      },
    },
    {
      id: "active_contract",
      header: t("pastors.columns.contract"),
      cell: ({ row }) => {
        const contract = row.original.attributes.active_contract
        if (!contract) return <span className="text-xs text-muted-foreground">{t("pastors.columns.no_contract")}</span>
        const contractStatus = contract.data.attributes.status
        return (
          <Badge variant={CONTRACT_VARIANTS[contractStatus] ?? "outline"} className="text-xs">
            {contractStatus === "active"
              ? t("pastors.columns.contract_active")
              : contractStatus === "expired"
                ? t("pastors.columns.contract_expired")
                : contractStatus}
          </Badge>
        )
      },
    },
    {
      id: "credential_expiry",
      header: t("pastors.columns.credential"),
      cell: ({ row }) => {
        const expiry = row.original.attributes.credential_expiry_date
        if (!expiry) return <span className="text-xs text-muted-foreground">—</span>
        const date = new Date(expiry)
        const today = new Date()
        const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
        const isExpired = date < today
        const isSoon = date <= in30 && !isExpired
        return (
          <span className={`text-xs ${isExpired ? "text-destructive font-semibold" : isSoon ? "text-orange-500 font-semibold" : "text-muted-foreground"}`}>
            {date.toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" })}
          </span>
        )
      },
    },
  ]
}
